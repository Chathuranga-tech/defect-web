const Layout = ({ sidebar, headerRight, children, footer }) => {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">🐞 Defect Manager</div>
        <div className="header-right">{headerRight}</div>
      </header>
      <div className="app-body">
        <aside className="app-sidebar">{sidebar}</aside>
        <main className="app-content">{children}</main>
      </div>
      <footer className="app-footer">{footer || '© ' + new Date().getFullYear() + ' Defect Manager'}</footer>
    </div>
  )
}

export default Layout


