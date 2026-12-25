export const PHOTON_HEADER_LENGTH = 12;
export const COMMAND_HEADER_LENGTH = 12;

/** Todos los mensajes de Photon empiezan por este byte. */
export const MESSAGE_SIGNATURE = 243;

/** Los mensajes cifrados tienen este bit activo en su tipo. */
export const ENCRYPTED_MESSAGE_FLAG = 0x80;

export const PacketFlag = {
    Encrypted: 1,
    CrcEnabled: 0xcc,
} as const;

/** Comandos que transportan mensajes. El resto (confirmaciones, pings...) no interesa. */
export const CommandType = {
    SendReliable: 6,
    SendUnreliable: 7,
    SendFragment: 8,
} as const;

export const MessageType = {
    OperationRequest: 2,
    OperationResponse: 3,
    Event: 4,
    /** Algunas versiones de Albion envían así sus respuestas. */
    AlternativeOperationResponse: 7,
} as const;
