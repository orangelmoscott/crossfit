import AuthForm from '@/components/AuthForm'

export default function RegisterPage() {
    return (
        <main style={{ padding: 40 }}>
            <h2>Registro</h2>
            <AuthForm mode="register" />
        </main>
    )
}
