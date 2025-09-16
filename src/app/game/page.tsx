import { redirect } from 'next/navigation';

export default function GamePage() {
  // Redirect to new games structure
  redirect('/games/plinko');
}
