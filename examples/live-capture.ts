import { AlbionSniffer, Events, Operations } from "../src/index.ts";
import type { AlbionEvent, AlbionOperationResponse, SnifferError } from "../src/index.ts";

/** Muestra los personajes que aparecen cerca y las órdenes de mercado que consultas. */

function showNewCharacter(event: AlbionEvent<typeof Events.NewCharacter>): void {
    const { name, guildName } = event.properties;
    console.log(`Personaje cercano: ${name} [${guildName || "sin gremio"}]`);
}

function showMapChange(response: AlbionOperationResponse<typeof Operations.ChangeCluster>): void {
    console.log(`Cambio de mapa: ${response.properties.clusterId}`);
}

function showMarketOrders(response: AlbionOperationResponse<typeof Operations.AuctionGetOffers>): void {
    const { marketOrders = [] } = response.properties;
    console.log(`Órdenes de mercado recibidas: ${marketOrders.length}`);
}

function showError(error: SnifferError): void {
    console.error(error.message);
}

const sniffer = new AlbionSniffer();

function stopSniffer(): void {
    sniffer.stop();
    process.exit(0);
}

sniffer.onEvent(Events.NewCharacter, showNewCharacter);
sniffer.onOperationResponse(Operations.ChangeCluster, showMapChange);
sniffer.onOperationResponse(Operations.AuctionGetOffers, showMarketOrders);
sniffer.onError(showError);
process.once("SIGINT", stopSniffer);
sniffer.start();
console.log("Capturando el tráfico de Albion Online. Pulsa Ctrl+C para terminar.");
