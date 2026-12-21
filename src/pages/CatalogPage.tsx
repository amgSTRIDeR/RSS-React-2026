import { useLoaderData, useNavigate, useNavigation, useRevalidator } from 'react-router-dom';
import { SearchForm } from '../components/SearchForm';
import { CatalogResults } from '../components/CatalogResults';
import { catalogLoader } from '../routing/loaders';
import { catalogUrl } from '../routing/urls';

export function CatalogPage() {
  const { query, result } = useLoaderData<typeof catalogLoader>();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const loading = navigation.state === 'loading' || revalidator.state === 'loading';
  return (
    <main>
      <h1>Characters</h1>
      <SearchForm
        key={query.search}
        initialSearch={query.search}
        onSearch={(search) => {
          void navigate(catalogUrl({ page: 1, search }));
        }}
      />
      <CatalogResults
        page={query.page}
        result={loading ? { status: 'loading' } : result}
        onPageChange={(next) => {
          if (next !== query.page) void navigate(catalogUrl({ ...query, page: next }));
        }}
        onRetry={() => {
          void revalidator.revalidate();
        }}
      />
    </main>
  );
}
