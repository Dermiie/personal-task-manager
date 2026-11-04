import { useNavigate } from 'react-router-dom';
import TaskCard from '../component/TaskCard';
import { useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useTasks } from '../hooks/useTasks';
import LoadingScreen from '../component/Loading';
import { EmptyState } from '../component/EmptyPage';

type Tab = 'all' | 'Important' | 'Urgent';

export default function MyTasksPage() {
  const navigate = useNavigate();
  const topRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'all' | 'Important' | 'Urgent'>('all');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);

  const { data, isLoading, error } = useTasks({
    page,
    search: debouncedSearch,
    tab,
  });

  const tasks = data?.tasks || [];
  const totalPages = data?.pagination.totalPages ?? 1;
  const totalTasks = data?.pagination.totalTasks ?? 0;

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1); // a new search always starts from the first page
  }

  function handleTabChange(next: Exclude<Tab, 'all'>) {
    setTab((current) => (current === next ? 'all' : next));
    setPage(1);
  }

  const tabButtonClass = (active: boolean) =>
    `px-3 py-1 rounded-lg border cursor-pointer ${
      active ? 'bg-gray-200 border-grey-200' : 'border-gray-500'
    }`;

  return (
    <div className="flex flex-col  md:gap-4 " ref={topRef}>
      <header className="flex justify-between gap-20 items-center py-8">
        <h1 className="text-2xl">My Tasks</h1>
        <input
          type="text"
          placeholder="Search Task"
          className="rounded-md border border-gray-300 px-4 py-2 grow focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
        />

        <button
          className="text-theme cursor-pointer"
          onClick={() => navigate('/new-task')}
        >
          + Add New Task
        </button>
        {(tasks.length > 0 || tab !== 'all' || debouncedSearch) && (
          <div className="flex gap-2">
            <button
              type="button"
              className={tabButtonClass(tab === 'Important')}
              aria-pressed={tab === 'Important'}
              onClick={() => handleTabChange('Important')}
            >
              View only Important Tasks
            </button>
            <button
              type="button"
              className={tabButtonClass(tab === 'Urgent')}
              aria-pressed={tab === 'Urgent'}
              onClick={() => handleTabChange('Urgent')}
            >
              View only Urgent Tasks
            </button>
          </div>
        )}
      </header>
      <main className="flex flex-1 flex-col">
        {isLoading && <LoadingScreen message="Loading Tasks" />}
        {error && <p role="alert">{error.message}</p>}
        {!isLoading &&
          !error &&
          tasks.length === 0 &&
          (debouncedSearch ? (
            <EmptyState
              icon="🔍"
              title="No matching tasks"
              description={`No tasks match "${debouncedSearch}". Try a different search.`}
            />
          ) : tab !== 'all' ? (
            <EmptyState
              icon="🏷️"
              title={`No ${tab} tasks`}
              description={`You don't have any tasks tagged ${tab}.`}
            />
          ) : (
            <EmptyState
              icon="📝"
              title="No tasks yet"
              description="Create your first task to get started."
            />
          ))}
        <div className=" grid grid-cols-2 gap-4">
          {tasks.map((task) => {
            return <TaskCard key={task.id} task={task} />;
          })}
        </div>
      </main>
      {tasks.length > 0 && (
        <div className="sticky bottom-0 bg-white border-t border-gray-300 py-3 text-center">
          <div className="flex justify-between">
            <div className="flex gap-2">
              <p>
                Page {page} of {totalPages}
              </p>
              <p>Total Tasks: {totalTasks}</p>
            </div>

            <div className="gap-4 flex items-center">
              <button
                className="border border-gray-500 px-4 py-1 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <button
                className="border border-gray-500 px-4 py-1 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              topRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="mt-2 cursor-pointer text-lg text-theme underline"
          >
            Back to Top
          </button>
        </div>
      )}
    </div>
  );
}
