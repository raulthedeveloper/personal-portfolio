export async function getServerSideProps() {
  return { redirect: { destination: "/engineering-lab", permanent: false } };
}
export default function LegacyProjects() {
  return null;
}
