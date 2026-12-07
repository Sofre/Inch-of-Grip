import React from "react";
import ReactDOM from "react-dom/client";
import ArticleEditor from "./pages/article-editor";
import AdminDashboard from "./pages/admin-dashboard";
import ArticlesPage from "./pages/articles";
import Homepage from "./pages/homepage";

const route = window.location.pathname.replace(/\/+$/, "") || "/";
const isArticleEditor = route === "/admin/articles/new"
  || /^\/admin\/articles\/[^/]+\/edit$/.test(route);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isArticleEditor
      ? <ArticleEditor />
      : route === "/admin"
        ? <AdminDashboard />
        : route === "/articles" || route.startsWith("/articles/")
          ? <ArticlesPage />
          : <Homepage />}
  </React.StrictMode>,
);
