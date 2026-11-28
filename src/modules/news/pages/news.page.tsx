import { FC, useEffect, useState } from "react";
import "./news.page.scss";

import Sidebar from "../../../shared/ui/sidebar/sidebar.component";
import useAuthStore from "../../../store/auth.store";
import CreateNewsCategoryComponent from "../components/create-news-category.component";
import { NewsCategory } from "../types/news-category.type";
import { newsCategoryService } from "../services/news-category.service";
import { useNavigate } from "react-router";
import CreateNewsModal from "../components/create-news.component";

import { useTranslation } from "react-i18next";
import { useShallow } from 'zustand/react/shallow';
import { useToast } from "../../../shared/hooks/use-toast.hook";


const NewsPage: FC = () => {
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore(useShallow(state => ({ isAdmin: state.isAdmin })));
  const { t } = useTranslation("news");
  const toast = useToast();

  useEffect(() => {
    newsCategoryService.getAll().then((res) => setCategories(res));
  }, []);

  const openModal = (
    categoryId: string,
    publish_permission: "all" | "admins"
  ) => {
    if (!isAdmin && publish_permission === "admins") {
      toast.error(t("news.errors.accessDenied"));

      return;
    }

    setSelectedCategoryId(categoryId);
  };
  const closeModal = () => setSelectedCategoryId(null);

  return (
    <div className="news-page">
      <Sidebar />

      <main className="content">
        <h1>{t("news.title")}</h1>

        {isAdmin && (
          <CreateNewsCategoryComponent setCategories={setCategories} />
        )}

        {categories.map((category) => {
          return (
            <section className="category" key={category.id}>
              <h2 className="category__title">{category.name}</h2>
              <p className="category__description">{category.description}</p>

              <div className="category__news-list news-list">
                {category.news.map((news) => {
                  if (news.isApproved || isAdmin) {
                    return (
                      <article
                        className={`news-card ${news.isApproved ? "" : "news-card--pending"}`}
                        key={news.id}
                        onClick={() => navigate(`/news/${news.id}`)}
                      >
                        <div className="news-card__content">
                          <h3 className="news-card__title">{news.title}</h3>
                          <div className="news-card__meta">
                            <span className="news-card__author">
                              <span className="news-card__icon">✍️</span> {news.author}
                            </span>
                            {!news.isApproved && isAdmin && (
                              <span className="news-card__status badge-pending">{t("news.status.pending")}</span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  }
                  return null;
                })}
                <article
                  onClick={() =>
                    openModal(category.id, category.publish_permission)
                  }
                  className="news-card news-card--create-btn"
                >
                  <div className="news-card__create-content">
                    <span className="news-card__create-icon">+</span>
                    <p>{t("news.addNewsPrompt")}</p>
                  </div>
                </article>
              </div>
            </section>
          );
        })}
      </main>

      {selectedCategoryId !== null && (
        <CreateNewsModal
          closeModal={closeModal}
          categoryId={selectedCategoryId}
        />
      )}
    </div>
  );
};

export default NewsPage;
