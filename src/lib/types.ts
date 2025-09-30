export type Farmer = {
  id: string;
  name: string;
  avatarUrl: string;
  reputation: number;
  isVerified: boolean;
};

export type Harvest = {
  id: string;
  name: string;
  farmer: Farmer;
  cropType: string;
  location: string;
  fundingGoal: number;
  fundingRaised: number;
  riskIndex: number;
  isGreen: boolean;
  imageUrl: string;
  imageHint: string;
};
