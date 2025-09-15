"use client"

import { useEffect, useState } from "react";
import { createClient } from "polkadot-api";
import { paseo } from "polkadot-api/chains";
import { start } from "polkadot-api/smoldot";
import { getSmProvider } from "polkadot-api/sm-provider";
import { dot, MultiAddress } from "@polkadot-api/descriptors";
import { decodeAddress, encodeAddress } from '@polkadot/util-crypto';
import {
    getInjectedExtensions,
    connectInjectedExtension,
    InjectedExtension,
    InjectedPolkadotAccount,
  } from "polkadot-api/pjs-signer"

async function getPolkadotSigner() {
    // Get the list of installed extensions
const extensions: string[] = getInjectedExtensions()
 
// Connect to an extension
const selectedExtension: InjectedExtension = await connectInjectedExtension(
  extensions[0],
)
 
// Get accounts registered in the extension
const accounts: InjectedPolkadotAccount[] = selectedExtension.getAccounts()

console.log({polkaAccounts: accounts});
 
// The signer for each account is in the `polkadotSigner` property of `InjectedPolkadotAccount`
const polkadotSigner = accounts[0].polkadotSigner

return polkadotSigner
}

function getPaseoAddress(mainNetAddress: string) {

// Get the SS58 prefix from Paseo chain spec
const paseoPrefix = 42; // fallback 42 if not set

// Decode the mainnet address to raw public key bytes
const rawPublicKey = decodeAddress(mainNetAddress);

// Re-encode raw key to Paseo SS58 format
const paseoAddress = encodeAddress(rawPublicKey, paseoPrefix);
return paseoAddress
}


async function getTalismanSigner() {
    // Dynamically import only on client
    const { web3Enable, web3Accounts, web3FromAddress } = await import('@polkadot/extension-dapp');
  
    await web3Enable('Your DApp');
    const accounts = await web3Accounts();

    console.log({accounts})
  
    if (accounts.length === 0) {
      throw new Error('No Talisman accounts found');
    }
  
    const address = accounts[0].address;
    const injector = await web3FromAddress(address);
  
    const paseoAddress = getPaseoAddress(address)
    console.log({injector})
    console.log({signer: injector.signer})
    return {
      address: paseoAddress,
      signer: injector.signer,
    };
  }

export default function Me() {

    const [address, setAddress] = useState("")
    const [amount, setAmount] = useState(0)
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        // Render stable server-side markup or loading state only
        return <div>Loading...</div>;
    }

    const send = async () => {
        const smoldot = start();
          const chain = await smoldot.addChain({ chainSpec: paseo });
    
          // Create client
          const client = createClient(getSmProvider(chain));
    
          // Get typed API
          const dotApi = client.getTypedApi(dot);
        const transfer = dotApi.tx.Balances.transfer_keep_alive({dest: MultiAddress.Id(address), value: BigInt(amount)  * 10n ** 10n})

        const polkadotSigner = await getPolkadotSigner()
        const subscription = transfer.signSubmitAndWatch(polkadotSigner).subscribe({
            next: (txEvent) => {
                console.log({txEvent})
            },
            error: (error) => {
              console.error('Error sending transaction:', error);
            },
            complete: () => {
              console.log('Transaction subscription closed');
            }
          });
    }
    


    return (
        <div className="w-full h-screen bg-white" >
            <form className="flex flex-col w-[300px] items-stretch gap-y-4" onSubmit={e => {
                e.preventDefault()
                send()
            }} >
                <label id="address" >Address</label>
                <input name="address" value={address} className="border-black border" onChange={e => setAddress(e.target.value)} />
                <label id="amount" >Amount</label>
                <input name="amount" value={amount} className="border-black border" onChange={e => setAmount(Number(e.target.value))} />
                <button className="bg-black text-white hover:cursor-pointer" >send</button>
            </form>
            
        </div>
    )
}