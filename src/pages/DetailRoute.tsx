import {
  useLoaderData,
  useNavigate,
  useParams,
  useRevalidator,
  useSearchParams,
} from 'react-router-dom';
import { FilePanel, PassengerFile } from '../components/PassengerFile';
import { Loading } from '../components/Feedback';
import { catalogUrl, readCatalogQuery } from '../routing/urls';
import { detailLoader } from '../routing/loaders';

export function DetailRoute() {
  const { id, result } = useLoaderData<typeof detailLoader>();
  const { page } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  function close() {
    void navigate(catalogUrl(readCatalogQuery(page, params)));
  }
  return (
    <FilePanel onClose={close}>
      {revalidator.state === 'loading' ? (
        <Loading detail />
      ) : id === null ? (
        <>
          <h2>Invalid passenger ID</h2>
          <button type="button" onClick={close}>
            Close file
          </button>
        </>
      ) : result.status === 'success' ? (
        <PassengerFile character={result.data} />
      ) : result.status === 'error' && result.notFound ? (
        <>
          <h2>Passenger not found</h2>
          <button type="button" onClick={close}>
            Close file
          </button>
        </>
      ) : (
        <>
          <h2>Could not load details</h2>
          <button
            type="button"
            onClick={() => {
              void revalidator.revalidate();
            }}
          >
            Retry
          </button>
        </>
      )}
    </FilePanel>
  );
}
