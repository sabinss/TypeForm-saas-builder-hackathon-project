
"use client"

import React from 'react'
import { trpc } from '~/trpc/client'
import { useRouter } from 'next/navigation'

const LoginPage = () => {
    const router = useRouter();

    const login = trpc.auth.login.useMutation()

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        login.mutate({
            email: 'devconf@example.com',
            password: 'P@ssw0rd',
        })
        router.push('/dashboard')
    }
    return (
        <div>
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <input type="email" placeholder="Email" />
                <input type="password" placeholder="Password" />
                <button type="submit">Login</button>
            </form>
        </div>
    )
}

export default LoginPage;
