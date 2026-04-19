import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "首页" },
  { to: "/lesson", label: "课程实验" },
  { to: "/challenge", label: "探究挑战" },
  { to: "/summary", label: "测试总结" },
];

export default function TopBar() {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-badge">光</div>
        <div>
          <div className="brand-title">光影捕手</div>
          <div className="brand-subtitle">初中物理光学虚拟仿真实验平台</div>
        </div>
      </div>

      <nav className="nav-links">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
