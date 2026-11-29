import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Episodes from '../app/components/Episodes';
import LeftColumn from '../app/components/LCARS/leftColumn';

const MOCK_EPISODES = [
  {
    season: 3,
    number: 1,
    airdate: '1989-09-25',
    name: 'Evolution',
    rating: { average: 7.4 },
  },
  {
    season: 4,
    number: 1,
    airdate: '1990-09-24',
    name: 'The Best of Both Worlds, Part II',
    rating: { average: 9.1 },
  },
  {
    season: 4,
    number: 2,
    airdate: '1990-10-01',
    name: 'Family',
    rating: { average: 8.5 },
  },
  {
    season: 4,
    number: 3,
    airdate: '1990-10-08',
    name: 'Brothers',
    rating: { average: 8.2 },
  },
  {
    season: 4,
    number: 4,
    airdate: '1990-10-15',
    name: 'Suddenly Human',
    rating: { average: null },
  },
  {
    season: 5,
    number: 1,
    airdate: '1991-09-23',
    name: 'Redemption II',
    rating: { average: 8.0 },
  },
];

function renderEpisodes(seasonId = '4') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/seasons/${seasonId}`]}>
        <Routes>
          <Route path="/seasons/:seasonId" element={<Episodes />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

function renderEpisodesWithSeasonNav(seasonId = '4') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/seasons/${seasonId}`]}>
        <Routes>
          <Route
            path="/seasons/:seasonId"
            element={
              <>
                <LeftColumn />
                <Episodes />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => MOCK_EPISODES,
    } as Response)
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('<Episodes />', () => {
  it('renders the season heading', () => {
    renderEpisodes('4');
    expect(screen.getByText('Season 4')).toBeInTheDocument();
  });

  it('shows only episodes for the requested season', async () => {
    renderEpisodes('4');
    await waitFor(() =>
      expect(
        screen.getByText('The Best of Both Worlds, Part II')
      ).toBeInTheDocument()
    );
    expect(screen.getByText('Family')).toBeInTheDocument();
    expect(screen.getByText('Brothers')).toBeInTheDocument();
    expect(screen.queryByText('Evolution')).not.toBeInTheDocument();
    expect(screen.queryByText('Redemption II')).not.toBeInTheDocument();
  });

  it('filters episodes by title (case-insensitive)', async () => {
    renderEpisodes('4');
    await waitFor(() => expect(screen.getByText('Family')).toBeInTheDocument());

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'family' },
    });

    expect(screen.getByText('Family')).toBeInTheDocument();
    expect(screen.queryByText('Brothers')).not.toBeInTheDocument();
    expect(
      screen.queryByText('The Best of Both Worlds, Part II')
    ).not.toBeInTheDocument();
  });

  it('clears the title filter when the season changes', async () => {
    renderEpisodesWithSeasonNav('4');
    await waitFor(() => expect(screen.getByText('Family')).toBeInTheDocument());

    const filter = screen.getByRole('textbox', { name: 'Filter by title' });
    fireEvent.change(filter, { target: { value: 'family' } });
    expect(screen.getByText('Family')).toBeInTheDocument();
    expect(screen.queryByText('Brothers')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^V$/ }));

    await waitFor(() =>
      expect(screen.getByText('Redemption II')).toBeInTheDocument()
    );
    expect(screen.getByText('Season 5')).toBeInTheDocument();
    expect(screen.queryByText('NO MATCHING EPISODES')).not.toBeInTheDocument();
    expect(screen.queryByText('Family')).not.toBeInTheDocument();
    expect(
      screen.getByRole('textbox', { name: 'Filter by title' })
    ).toHaveValue('');
  });

  it('clears filter to show all season episodes again', async () => {
    renderEpisodes('4');
    await waitFor(() =>
      expect(screen.getByText('Brothers')).toBeInTheDocument()
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'brothers' } });
    expect(screen.queryByText('Family')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: '' } });
    expect(screen.getByText('Family')).toBeInTheDocument();
    expect(screen.getByText('Brothers')).toBeInTheDocument();
  });

  it('sorts from a button in each column header', async () => {
    renderEpisodes('4');
    await waitFor(() =>
      expect(screen.getByText('Brothers')).toBeInTheDocument()
    );

    const numberButton = screen.getByRole('button', { name: /^#/ });
    const titleButton = screen.getByRole('button', { name: 'Title' });
    const ratingButton = screen.getByRole('button', { name: 'Rating' });
    for (const button of [numberButton, titleButton, ratingButton]) {
      expect(button).toHaveAttribute('type', 'button');
      expect(button.closest('th')).not.toBeNull();
    }

    fireEvent.click(ratingButton);
    const ascRows = screen.getAllByRole('row').slice(1);
    expect(ascRows[0]).toHaveTextContent('Brothers');
  });

  it('sorts by rating ascending then descending on header click', async () => {
    renderEpisodes('4');
    await waitFor(() =>
      expect(screen.getByText('Brothers')).toBeInTheDocument()
    );

    const ratingHeader = screen.getByRole('button', { name: 'Rating' });

    fireEvent.click(ratingHeader);
    const ascRows = screen.getAllByRole('row').slice(1);
    expect(ascRows[0]).toHaveTextContent('Brothers'); // 8.2 lowest

    fireEvent.click(ratingHeader);
    const descRows = screen.getAllByRole('row').slice(1);
    expect(descRows[0]).toHaveTextContent('The Best of Both Worlds, Part II'); // 9.1 highest
  });

  it('sorts by title alphabetically on header click', async () => {
    renderEpisodes('4');
    await waitFor(() => expect(screen.getByText('Family')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Title' }));
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Brothers');
    expect(rows[1]).toHaveTextContent('Family');
    expect(rows[2]).toHaveTextContent('Suddenly Human');
    expect(rows[3]).toHaveTextContent('The Best of Both Worlds, Part II');
  });

  it('sorts N/A ratings to the bottom in both ascending and descending order', async () => {
    renderEpisodes('4');
    await waitFor(() =>
      expect(screen.getByText('Brothers')).toBeInTheDocument()
    );

    const ratingHeader = screen.getByRole('button', { name: 'Rating' });

    // ascending: lowest rated first, N/A last
    fireEvent.click(ratingHeader);
    let rows = screen.getAllByRole('row').slice(1);
    expect(rows[rows.length - 1]).toHaveTextContent('Suddenly Human');

    // descending: highest rated first, N/A still last
    fireEvent.click(ratingHeader);
    rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('The Best of Both Worlds, Part II');
    expect(rows[rows.length - 1]).toHaveTextContent('Suddenly Human');
  });

  it('shows RED ALERT when the API call fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network Error'))
    );
    renderEpisodes('4');
    await waitFor(() =>
      expect(screen.getByText('RED ALERT')).toBeInTheDocument()
    );
    expect(screen.getByText('ERROR DETECTED')).toBeInTheDocument();
  });

  it('keeps the loaded episode list when a refetch fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_EPISODES,
      } as Response)
      .mockRejectedValueOnce(new Error('Network Error'));
    vi.stubGlobal('fetch', fetchMock);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/seasons/4']}>
          <Routes>
            <Route path="/seasons/:seasonId" element={<Episodes />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => expect(screen.getByText('Family')).toBeInTheDocument());

    // Query updates are delivered on a timeout. Flush that before asserting.
    await act(async () => {
      await queryClient.refetchQueries({ queryKey: ['episodes'] });
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(queryClient.getQueryState(['episodes'])?.status).toBe('error');
    expect(screen.getByText('Season 4')).toBeInTheDocument();
    expect(screen.getByText('Family')).toBeInTheDocument();
    expect(
      screen.getByText('The Best of Both Worlds, Part II')
    ).toBeInTheDocument();
    expect(screen.queryByText('RED ALERT')).not.toBeInTheDocument();
  });
});
