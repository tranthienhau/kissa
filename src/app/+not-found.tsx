import { Redirect } from 'expo-router';

// Old or mistyped links (shared episode links, push payloads) land on Home instead of an error.
export default function NotFound() {
  return <Redirect href="/home" />;
}
