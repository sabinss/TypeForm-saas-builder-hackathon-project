'use client'
import React from 'react'
import { trpc } from "~/trpc/client";
const DashboardPage = () => {

    const me = trpc.auth.me.useQuery()

    return (
        <div>
            <div>DashboardPage</div>
            <pre>{JSON.stringify(me, null, 2)}</pre>
        </div>
    )
}

export default DashboardPage