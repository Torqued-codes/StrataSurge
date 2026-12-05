use anchor_lang::prelude::*;

use crate::constants::{CONFIG_SEED, MAX_FEE_BPS};
use crate::errors::StrataSurgeError;
use crate::state::ProtocolConfig;

#[derive(Accounts)]
pub struct UpdateConfig<'info> {
    pub admin: Signer<'info>,

    #[account(
        mut,
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = admin @ StrataSurgeError::UnauthorizedAdmin
    )]
    pub config: Account<'info, ProtocolConfig>,
}

pub fn handler(
    ctx: Context<UpdateConfig>,
    new_fee_bps: Option<u16>,
    new_arbitrator: Option<Pubkey>,
    paused: Option<bool>,
) -> Result<()> {
    let config = &mut ctx.accounts.config;

    if let Some(fee) = new_fee_bps {
        require!(fee <= MAX_FEE_BPS, StrataSurgeError::FeeExceedsMaximum);
        config.fee_bps = fee;
    }

    if let Some(arbitrator) = new_arbitrator {
        config.arbitrator = arbitrator;
    }

    if let Some(pause_state) = paused {
        config.paused = pause_state;
    }

    Ok(())
}