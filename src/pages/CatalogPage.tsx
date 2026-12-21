import { useParams } from 'react-router-dom';

export function CatalogPage() {
  const { page } = useParams();
  return (
    <main>
      <h1>Characters</h1>
      <p>Page {page}</p>
    </main>
  );
}
