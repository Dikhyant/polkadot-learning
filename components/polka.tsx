"use client"

import { dot } from "@polkadot-api/descriptors"
import { createClient } from "polkadot-api"
import { getSmProvider } from "polkadot-api/sm-provider";
import { chainSpec } from "polkadot-api/chains/polkadot";
import { paseo } from "polkadot-api/chains";
import { start } from "polkadot-api/smoldot";
import { useEffect } from "react";

const Polka = () => {
    useEffect(() => {
      (async () => {
        const smoldot = start();
        const chain = await smoldot.addChain({ chainSpec: paseo });
        
        // Connect to the polkadot relay chain.
        const client = createClient(
        getSmProvider(chain)
        );
        
        // With the `client`, you can get information such as subscribing to the last
        // block to get the latest hash:
        // client.finalizedBlock$.subscribe((finalizedBlock) =>
        // console.log({finalizedBlock}),
        // )
        
        // To interact with the chain, you need to get the `TypedApi`, which includes
        // all the types for every call in that chain:
        const dotApi = client.getTypedApi(dot)

        
        // get the value for an account
        const accountInfo = await dotApi.query.System.Account.getValue(
        "148PtEd8EtXBwMHC4K9c1AENPqMkkocL66y8XCppaYjxXAXu",
        )

        console.log({free: accountInfo.data.free})
      })()
    },[])
    return (<></>)
  }

  export default Polka