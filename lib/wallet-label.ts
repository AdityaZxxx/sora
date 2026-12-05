import { DEFAULT_WALLET_NAME } from "@/lib/constants";

type WalletLabelInput = {
  name: string | null;
};

export function walletLabel(wallet: WalletLabelInput) {
  return wallet.name ?? DEFAULT_WALLET_NAME;
}
