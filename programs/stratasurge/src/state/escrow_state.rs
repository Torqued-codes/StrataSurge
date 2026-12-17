use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum PaymentAsset {
    Usdc, // 0 - SPL token (e.g., USDC mint)
    Sol,  // 1 - Native SOL (lamports)
    Eth,  // 2 - Wrapped ETH SPL token on Solana (e.g., wETH mint)
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum EscrowStatus {
    Funded,    // 0
    Submitted, // 1
    Completed, // 2
    Cancelled, // 3
    Disputed,  // 4
    Resolved,  // 5
}

#[account]
#[derive(InitSpace)]
pub struct EscrowState {
    pub escrow_id: u64,             // 8 bytes
    pub client: Pubkey,             // 32 bytes
    pub provider: Pubkey,           // 32 bytes
    pub payment_asset: PaymentAsset,// 1 byte
    pub payment_mint: Pubkey,       // 32 bytes (Pubkey::default() for native SOL, or token mint)
    pub amount: u64,                // 8 bytes (raw token units or lamports)
    pub deadline: i64,              // 8 bytes
    pub status: EscrowStatus,       // 1 byte
    pub deliverable_hash: [u8; 32], // 32 bytes
    pub encrypted_key: [u8; 64],    // 64 bytes
    pub key_len: u8,                // 1 byte
    pub bump: u8,                   // 1 byte
    pub vault_bump: u8,             // 1 byte
}