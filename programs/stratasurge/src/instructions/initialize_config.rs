use anchor_lang::prelude::*;
use anchor_spl::token::Mint;

use crate::constants::{CONFIG_SEED, MAX_FEE_BPS};
use crate::errors::StrataSurgeError;
use crate::state::ProtocolConfig;

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    /// CHECK: Designated dispute resolution authority stored in config
    pub arbitrator: UncheckedAccount<'info>,

    /// CHECK: Treasury wallet authority that owns the protocol fee USDC ATA
    pub treasury: UncheckedAccount<'info>,

    pub usdc_mint: Account<'info, Mint>,

    #[account(
        init,
        payer = admin,
        space = 8 + ProtocolConfig::INIT_SPACE,
        seeds = [CONFIG_SEED],
        bump
    )]
    pub config: Account<'info, ProtocolConfig>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<InitializeConfig>, fee_bps: u16) -> Result<()> {
    require!(fee_bps <= MAX_FEE_BPS, StrataSurgeError::FeeExceedsMaximum);

    let config = &mut ctx.accounts.config;
    config.admin = ctx.accounts.admin.key();
    config.arbitrator = ctx.accounts.arbitrator.key();
    config.treasury = ctx.accounts.treasury.key();
    config.usdc_mint = ctx.accounts.usdc_mint.key();
    config.fee_bps = fee_bps;
    config.paused = false;
    config.bump = ctx.bumps.config;

    Ok(())
}