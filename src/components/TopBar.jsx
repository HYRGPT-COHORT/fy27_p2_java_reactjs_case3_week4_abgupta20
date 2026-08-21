import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';

// top bar - search on the left, title on the right
const TopBar = ({ title, showSearch = false, search = '', onSearchChange, onMenuClick }) => {
  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar-menu"
        onClick={onMenuClick}
        aria-label="open navigation"
      >
        <MenuIcon fontSize="small" style={{ color: '#fff' }} />
      </button>

      {showSearch ? (
        <div className="topbar-search">
          <SearchIcon fontSize="small" style={{ color: '#6b7280' }} />
          <input
            type="text"
            placeholder="Search issue by summary or description"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="search issues"
          />
        </div>
      ) : (
        <div className="topbar-spacer" />
      )}

      <div className="topbar-title">{title}</div>
    </header>
  );
};

export default TopBar;
