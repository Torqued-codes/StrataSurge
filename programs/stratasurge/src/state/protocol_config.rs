use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct ProtocolConfig {
    pub admin: Pubkey,      // 32 bytes
    pub arbitrator: Pubkey, // 32 bytes
    pub treasury: Pubkey,   // 32 bytes
    pub usdc_mint: Pubkey,  // 32 bytes
    pub fee_bps: u16,       // 2 bytes
    pub paused: bool,       // 1 byte
    pub bump: u8,           // 1 byte
}
