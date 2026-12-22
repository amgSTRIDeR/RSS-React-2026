import {
  useLoaderData,
  useNavigate,
  useParams,
  useSearchParams,
  useRevalidator,
} from 'react-router-dom';
import { Feedback, Loading } from '../components/Feedback';
import { FilePanel, PassengerFile } from '../components/PassengerFile';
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
  function retry() {
    void revalidator.revalidate();
  }

  return (
    <FilePanel id={id ?? 'INVALID'} onClose={close}>
      {revalidator.state === 'loading' ? (
        <Loading detail />
      ) : id === null ? (
        <Feedback
          title="404 — Invalid passenger ID"
          message="Rick entered a non-numeric ID. Obviously."
          action={{ label: 'Close file', onclick: close }}
        />
      ) : result.status === 'success' ? (
        <PassengerFile character={result.data} />
      ) : result.status === 'error' && result.notFound ? (
        <Feedback
          title="Passenger not found"
          message="This file is missing from every known dimension."
          action={{ label: 'Close file', onclick: close }}
        />
      ) : (
        <Feedback
          title="Scanner malfunction"
          message="Could not load this passenger file."
          action={{ label: 'Try another timeline', onclick: retry }}
        />
      )}
    </FilePanel>
  );
}
