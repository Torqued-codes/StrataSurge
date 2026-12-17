use anchor_lang::prelude::*;

pub mod constants;
pub mod errors;
pub mod events;
pub mod instructions;
pub mod state;

use instructions::*;
use state::PaymentAsset;

declare_id!("Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm");

#[program]
pub mod stratasurge {
    use super::*;

    pub fn initialize_config(ctx: Context<InitializeConfig>, fee_bps: u16) -> Result<()> {
        instructions::initialize_config::handler(ctx, fee_bps)
    }

    pub fn update_config(
        ctx: Context<UpdateConfig>,
        new_fee_bps: Option<u16>,
        new_arbitrator: Option<Pubkey>,
        paused: Option<bool>,
    ) -> Result<()> {
        instructions::update_config::handler(ctx, new_fee_bps, new_arbitrator, paused)
    }

    pub fn create_escrow(
        ctx: Context<CreateEscrow>,
        escrow_id: u64,
        amount: u64,
        deadline: i64,
        payment_asset: Option<PaymentAsset>,
    ) -> Result<()> {
        instructions::create_escrow::handler(ctx, escrow_id, amount, deadline, payment_asset)
    }

    pub fn submit_deliverable(
        ctx: Context<SubmitDeliverable>,
        deliverable_hash: [u8; 32],
        encrypted_key: [u8; 64],
        key_len: u8,
    ) -> Result<()> {
        instructions::submit_deliverable::handler(ctx, deliverable_hash, encrypted_key, key_len)
    }

    pub fn approve_and_unlock(ctx: Context<ApproveAndUnlock>) -> Result<()> {
        instructions::approve_and_unlock::handler(ctx)
    }

    pub fn cancel_expired_escrow(ctx: Context<CancelExpiredEscrow>) -> Result<()> {
        instructions::cancel_expired_escrow::handler(ctx)
    }

    pub fn raise_dispute(ctx: Context<RaiseDispute>) -> Result<()> {
        instructions::raise_dispute::handler(ctx)
    }
    pub fn resolve_dispute(
        ctx: Context<ResolveDispute>,
        provider_award: u64,
        client_refund: u64,
        release_key: bool,
    ) -> Result<()> {
        instructions::resolve_dispute::handler(ctx, provider_award, client_refund, release_key)
    }
}