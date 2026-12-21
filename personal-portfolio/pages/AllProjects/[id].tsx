export async function getServerSideProps() {
  return {
    redirect: { destination: "/engineering-lab#portfolio", permanent: false },
  };
}
export default function LegacyProject() {
  return null;
}
