import { useAuth } from "../auth/AuthContext";

export default function AccountPage() {
	const { user } = useAuth();

	return (
		<main>
			<h1>Account</h1>
			<p>Name: {user?.displayName}</p>
			<p>Role: {user?.role}</p>
		</main>
	);
}
