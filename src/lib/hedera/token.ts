/**
 * @fileoverview Functions for creating and managing harvest tokens on Hedera.
 * This includes token creation (fungible), minting, and associating tokens
 * with user accounts.
 */

import {
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  AccountBalanceQuery,
  TokenMintTransaction,
  TokenAssociateTransaction,
  PrivateKey,
  AccountId,
} from '@hashgraph/sdk';
import { client, operatorId } from './client';
import { storeTokenMetadata } from '../firestore';

interface TokenMetadata {
  farmerId: string;
  cropType: string;
  yieldEstimate: number; // in kilograms
  fundingGoal: number; // in USD
  harvestSeason: string; // e.g., "Q3 2024"
}

/**
 * Creates a new fungible token for a harvest listing.
 * @param name The name of the token (e.g., "Golden Wheat Harvest Token").
 * @param symbol The symbol of the token (e.g., "GWHT").
 * @param initialSupply The initial number of tokens to create.
 * @param metadata The metadata for the token.
 * @returns A promise that resolves with the new token ID.
 *
 * Example usage:
 * const tokenId = await createHarvestToken(
 *   "Golden Wheat Harvest Token",
 *   "GWHT",
 *   10000,
 *   {
 *     farmerId: 'user123',
 *     cropType: 'Wheat',
 *     yieldEstimate: 5000,
 *     fundingGoal: 15000,
 *     harvestSeason: 'Q3 2024'
 *   }
 * );
 * console.log(`Created token with ID: ${tokenId}`);
 */
export async function createHarvestToken(
  name: string,
  symbol: string,
  initialSupply: number,
  metadata: TokenMetadata
): Promise<string> {
  try {
    const transaction = await new TokenCreateTransaction()
      .setTokenName(name)
      .setTokenSymbol(symbol)
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(2) // Represents tokens that can be divided, e.g., for partial funding.
      .setInitialSupply(initialSupply * 100) // Adjust for decimals
      .setTreasuryAccountId(operatorId!)
      .setAdminKey(PrivateKey.fromString(process.env.HEDERA_OPERATOR_PRIVATE_KEY!))
      .setSupplyKey(PrivateKey.fromString(process.env.HEDERA_OPERATOR_PRIVATE_KEY!))
      .setFreezeDefault(false)
      .execute(client);

    const receipt = await transaction.getReceipt(client);
    const tokenId = receipt.tokenId;

    if (!tokenId) {
      throw new Error('Token creation failed, no token ID was returned.');
    }

    // Store metadata in Firestore
    await storeTokenMetadata(tokenId.toString(), {
      ...metadata,
      name,
      symbol,
      initialSupply,
      createdAt: new Date().toISOString(),
    });

    return tokenId.toString();
  } catch (error) {
    console.error('Error creating Hedera token:', error);
    throw new Error('Failed to create harvest token.');
  }
}

/**
 * Mints additional tokens for an existing fungible token.
 * @param tokenId The ID of the token to mint for.
 * @param amount The number of new tokens to mint.
 * @returns A promise that resolves with the new total supply.
 *
 * Example usage:
 * const newSupply = await mintHarvestToken('0.0.12345', 500);
 * console.log(`New total supply: ${newSupply}`);
 */
export async function mintHarvestToken(
  tokenId: string,
  amount: number
): Promise<number> {
  try {
    const transaction = await new TokenMintTransaction()
      .setTokenId(tokenId)
      .setAmount(amount * 100) // Adjust for decimals
      .execute(client);

    const receipt = await transaction.getReceipt(client);
    return receipt.totalSupply?.toNumber() || 0;
  } catch (error) {
    console.error('Error minting tokens:', error);
    throw new Error('Failed to mint tokens.');
  }
}

/**
 * Associates a token with an investor's account so they can receive it.
 * @param tokenId The ID of the token to associate.
 * @param investorAccountId The investor's Hedera account ID.
 * @param investorPrivateKey The investor's Hedera private key.
 * @returns A promise that resolves when the association is complete.
 *
 * Example usage:
 * await associateTokenWithInvestor(
 *   '0.0.12345',
 *   '0.0.54321',
 *   'investor_private_key_string'
 * );
 */
export async function associateTokenWithInvestor(
  tokenId: string,
  investorAccountId: string,
  investorPrivateKey: string
): Promise<void> {
  try {
    const transaction = await new TokenAssociateTransaction()
      .setAccountId(investorAccountId)
      .setTokenIds([tokenId])
      .freezeWith(client);
    
    const signedTx = await transaction.sign(PrivateKey.fromString(investorPrivateKey));
    const txResponse = await signedTx.execute(client);
    await txResponse.getReceipt(client);
  } catch (error) {
    console.error('Error associating token with investor account:', error);
    // Tolerate if association already exists
    if (error instanceof Error && error.message.includes('TOKEN_ALREADY_ASSOCIATED_TO_ACCOUNT')) {
        console.warn(`Token ${tokenId} already associated with account ${investorAccountId}`);
        return;
    }
    throw new Error('Failed to associate token.');
  }
}
