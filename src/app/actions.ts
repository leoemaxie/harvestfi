'use server';

import { z } from 'zod';
import {
  getFundingGoals,
  type FundingGoalsInput,
} from '@/ai/flows/ai-advisor-for-farmer-profile';
import {
  generateImpactReport,
  type GenerateImpactReportInput,
} from '@/ai/flows/gamified-impact-tracking';
import {
  createHarvestToken,
} from '@/lib/hedera/token';
import { purchaseHarvestTokens, redeemHarvestTokens } from '@/lib/hedera/investor';
import { verifyFarmer, getTransactionHistory, createHederaAccount } from '@/lib/hedera/user';
import { createUserProfile } from '@/lib/firestore';

const setupUserSchema = z.object({
    userId: z.string(),
    role: z.enum(['investor', 'farmer', 'admin']),
    fullName: z.string(),
    country: z.string(),
    region: z.string(),
    phone: z.string().optional(),
});

export async function setupUserAccount(values: z.infer<typeof setupUserSchema>) {
    const validatedValues = setupUserSchema.parse(values);
    const { accountId, privateKey } = await createHederaAccount()
    // console.log(accountId, privateKey);

    // await createUserProfile(validatedValues.userId, {
    //     role: validatedValues.role,
    //     fullName: validatedValues.fullName,
    //     country: validatedValues.country,
    //     region: validatedValues.region,
    //     phone: validatedValues.phone,
    //     hederaAccountId: accountId,
    //     hederaPrivateKey: privateKey, 
    //     createdAt: new Date().toISOString(),
    // });

    return { success: true, hederaAccountId: accountId };
}


const fundingSchema = z.object({
  crop: z.string(),
  soilType: z.string(),
  historicalYield: z.number(),
  weatherData: z.string(),
});

export async function getFundingSuggestion(values: FundingGoalsInput) {
  const validatedValues = fundingSchema.parse(values);
  try {
    const result = await getFundingGoals(validatedValues);
    return result;
  } catch (error) {
    console.error('Error in getFundingSuggestion action:', error);
    throw new Error('Failed to communicate with the AI advisor.');
  }
}

const impactSchema = z.object({
  hectaresFunded: z.number(),
  cropType: z.string(),
  familiesSustained: z.number(),
});

export async function getImpactReport(values: GenerateImpactReportInput) {
  const validatedValues = impactSchema.parse(values);
  try {
    const result = await generateImpactReport(validatedValues);
    return result;
  } catch (error) {
    console.error('Error in getImpactReport action:', error);
    throw new Error('Failed to generate the impact report.');
  }
}

const createTokenSchema = z.object({
  name: z.string(),
  symbol: z.string(),
  initialSupply: z.number(),
  metadata: z.object({
    farmerId: z.string(),
    cropType: z.string(),
    yieldEstimate: z.number(),
    fundingGoal: z.number(),
    harvestSeason: z.string(),
  }),
});

export async function createHarvestTokenAction(
  values: z.infer<typeof createTokenSchema>
) {
  const validatedValues = createTokenSchema.parse(values);
  try {
    const tokenId = await createHarvestToken(
      validatedValues.name,
      validatedValues.symbol,
      validatedValues.initialSupply,
      validatedValues.metadata
    );
    return { tokenId };
  } catch (error) {
    console.error('Error in createHarvestTokenAction:', error);
    throw new Error('Failed to create harvest token.');
  }
}

const purchaseTokenSchema = z.object({
  investorId: z.string(),
  investorAccountId: z.string(),
  investorPrivateKey: z.string(),
  tokenId: z.string(),
  amount: z.number(),
  hbarAmount: z.number(),
});

export async function purchaseHarvestTokensAction(
  values: z.infer<typeof purchaseTokenSchema>
) {
  const validatedValues = purchaseTokenSchema.parse(values);
  try {
    const transactionHash = await purchaseHarvestTokens(
      validatedValues.investorId,
      validatedValues.investorAccountId,
      validatedValues.investorPrivateKey,
      validatedValues.tokenId,
      validatedValues.amount,
      validatedValues.hbarAmount
    );
    return { transactionHash };
  } catch (error) {
    console.error('Error in purchaseHarvestTokensAction:', error);
    throw new Error('Failed to purchase harvest tokens.');
  }
}

const redeemTokenSchema = z.object({
  investorId: z.string(),
  tokenId: z.string(),
  amount: z.number(),
  redemptionType: z.enum(['CASH', 'PRODUCE']),
});

export async function redeemHarvestTokensAction(
  values: z.infer<typeof redeemTokenSchema>
) {
  const validatedValues = redeemTokenSchema.parse(values);
  try {
    const transactionHash = await redeemHarvestTokens(
      validatedValues.investorId,
      validatedValues.tokenId,
      validatedValues.amount,
      validatedValues.redemptionType
    );
    return { transactionHash };
  } catch (error) {
    console.error('Error in redeemHarvestTokensAction:', error);
    throw new Error('Failed to redeem harvest tokens.');
  }
}


const verifyFarmerSchema = z.object({
  adminId: z.string(),
  farmerId: z.string(),
  isVerified: z.boolean(),
});

export async function verifyFarmerAction(values: z.infer<typeof verifyFarmerSchema>) {
    const validatedValues = verifyFarmerSchema.parse(values);
    try {
        await verifyFarmer(validatedValues.adminId, validatedValues.farmerId, validatedValues.isVerified);
        return { success: true };
    } catch (error) {
        console.error('Error in verifyFarmerAction:', error);
        throw new Error('Failed to verify farmer.');
    }
}

const getHistorySchema = z.string();

export async function getTransactionHistoryAction(userId: string) {
    const validatedUserId = getHistorySchema.parse(userId);
    try {
        const history = await getTransactionHistory(validatedUserId);
        return history;
    } catch (error) {
        console.error('Error in getTransactionHistoryAction:', error);
        throw new Error('Failed to get transaction history.');
    }
}
