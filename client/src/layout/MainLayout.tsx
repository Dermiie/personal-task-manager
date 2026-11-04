import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';

export default function MainLayout() {
  return (
    <div className="h-screen overflow-hidden grid grid-rows-[auto_1fr_auto]">
      <header className="border-b border-gray-300 bg-white z-10">
        <NavBar />
      </header>

      <main className="min-h-0 overflow-y-auto">
        <div className="container w-11/12 md:w-9/12 mx-auto font-signika min-h-full flex flex-col">
          <Outlet />
        </div>
      </main>

      <footer />
    </div>
  );
}
