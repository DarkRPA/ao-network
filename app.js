import pack from "cap";
const {Cap, decoders} = pack;

import * as os from "os";
import { AODecoder } from './libs/AODecoder.js';
import { OnPacketEvent } from './libs/Events.js';
import * as data from './data/index.js';
import * as network from "network";
import { Interfaz } from "./interface.js";

export class App {
    constructor(debug = false) {
        this.interfaces = [];
        this.debug      = debug;

        this.events     = new OnPacketEvent();
        this.AODecoder  = new AODecoder(this.events, this.debug);
        this.data       = data;

        this.PROTOCOL   = decoders.PROTOCOL;

        this.init();
    }

    init = () => {       
        let networkInterfaces = os.networkInterfaces();
        //We are going to give support for Ethernet, for now
        let foundNetwork;

        for(let x in networkInterfaces){
            let inter = networkInterfaces[x];

            for(let red in inter){
                let redReal = inter[red];
                if(!redReal["address"] || redReal["family"] != "IPv4" || redReal["internal"]){
                    continue;
                }
                let IObject = new Interfaz(redReal["address"]);
                IObject.on_packet(this.onPacket);
                this.interfaces.push(IObject);
            }
        }
    }

    onPacket = (nBytes, trunc, interfazObtenida) => {
        if(interfazObtenida.linkType !== 'ETHERNET' || trunc || !Number.isSafeInteger(nBytes) || nBytes < 14 || nBytes > interfazObtenida.buffer.length) {
            return;
        }

        const buffer = interfazObtenida.buffer.subarray(0, nBytes);
        let ret = decoders.Ethernet(buffer);
        if(ret.info.type !== this.PROTOCOL.ETHERNET.IPV4) return;

        const ipOffset = ret.offset;
        if(ipOffset + 20 > nBytes || (buffer[ipOffset] >> 4) !== 4) return;
        const ipHeaderLength = (buffer[ipOffset] & 15) * 4;
        const ipLength = buffer.readUInt16BE(ipOffset + 2);
        if(ipHeaderLength < 20 || ipLength < ipHeaderLength + 8 || ipOffset + ipLength > nBytes) return;

        // Los fragmentos IP no contienen necesariamente una cabecera UDP completa.
        if((buffer.readUInt16BE(ipOffset + 6) & 0x3FFF) !== 0) return;
        ret = decoders.IPV4(buffer, ipOffset);
        if(ret.info.protocol !== this.PROTOCOL.IP.UDP) return;
        const { srcaddr, dstaddr } = ret.info;

        ret = decoders.UDP(buffer, ret.offset);
        // cap devuelve la longitud del payload, descontando los 8 bytes de UDP.
        if(ret.info.length < 0 || ret.offset + ret.info.length > ipOffset + ipLength) return;
        if(ret.info.srcport != 5056 && ret.info.dstport != 5056) return;

        if(this.debug) console.log("PACKET START:_____");
        const connection = `${srcaddr}:${ret.info.srcport}>${dstaddr}:${ret.info.dstport}`;
        this.AODecoder.packetHandler(buffer.subarray(ret.offset, ret.offset + ret.info.length), connection);
    }

    on(eventCode, callback){
        this.events.on(eventCode, callback);
    }

    use(callback){
        this.events.use(callback);
    }
}
