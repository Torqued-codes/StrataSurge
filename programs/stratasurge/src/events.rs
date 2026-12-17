use anchor_lang::prelude::*;

use crate::state::PaymentAsset;

#[event]
pub struct EscrowCreated {
    pub escrow_id: u64,
    pub client: Pubkey,
    pub provider: Pubkey,
    pub payment_asset: PaymentAsset,
    pub payment_mint: Pubkey,
    pub amount: u64,
    pub deadline: i64,
}

#[event]
pub struct DeliverableSubmitted {
    pub escrow_id: u64,
    pub provider: Pubkey,
    pub deliverable_hash: [u8; 32],
}

#[event]
pub struct DeliverableUnlocked {
    pub escrow_id: u64,
    pub client: Pubkey,
    pub provider: Pubkey,
    pub payment_asset: PaymentAsset,
    pub payment_mint: Pubkey,
    pub net_payout: u64,
    pub protocol_fee: u64,
    pub deliverable_hash: [u8; 32],
    pub encrypted_key: [u8; 64],
    pub key_len: u8,
}

#[event]
pub struct EscrowCancelled {
    pub escrow_id: u64,
    pub client: Pubkey,
    pub payment_asset: PaymentAsset,
    pub payment_mint: Pubkey,
    pub refunded_amount: u64,
}

#[event]
pub struct DisputeRaised {
    pub escrow_id: u64,
    pub raised_by: Pubkey,
}

#[event]
pub struct DisputeResolved {
    pub escrow_id: u64,
    pub payment_asset: PaymentAsset,
    pub payment_mint: Pubkey,
    pub provider_payout: u64,
    pub client_refund: u64,
    pub protocol_fee: u64,
    pub key_released: bool,
    pub encrypted_key: [u8; 64],
    pub key_len: u8,
}
