import React, { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { setCart } from "../redux/action";
import { addCartItem, isLoggedIn } from "../api/cart";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import toast from "react-hot-toast";

const API_URL = "http://localhost:3000";
const PAGE_LIMIT = 6;

const CATEGORIES = [
  { label: "All", value: null },
  { label: "Men's Clothing", value: "men's clothing" },
  { label: "Women's Clothing", value: "women's clothing" },
  { label: "Jewelery", value: "jewelery" },
  { label: "Electronics", value: "electronics" },
];

const normalizeProduct = (product) => ({
  ...product,
  price: Number(product.price),
});

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    page: 1,
    limit: PAGE_LIMIT,
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const addProduct = async (product) => {
    if (!isLoggedIn()) {
      toast.error("Please login to add to cart");
      navigate("/login");
      return;
    }
    try {
      const data = await addCartItem(product.id);
      dispatch(setCart(data.items ?? []));
      toast.success("Added to cart");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (activeCategory) {
        params.set("category", activeCategory);
      }

      const response = await fetch(`${API_URL}/products?${params}`);
      if (!response.ok) throw new Error("Failed to load products");

      const json = await response.json();
      const items = (json.data ?? json).map(normalizeProduct);

      setProducts(items);
      setPagination({
        total: json.total ?? items.length,
        totalPages: json.totalPages ?? 1,
        page: json.page ?? page,
        limit: json.limit ?? PAGE_LIMIT,
      });
    } catch {
      setProducts([]);
      setPagination({ total: 0, totalPages: 1, page: 1, limit: PAGE_LIMIT });
    } finally {
      setLoading(false);
    }
  }, [page, activeCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setPage(1);
  };

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = () => {
    const { totalPages } = pagination;
    const current = page;
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (current > 3) pages.push("...");

    const start = Math.max(2, current - 1);
    const end = Math.min(totalPages - 1, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    if (current < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const Loading = () => (
    <>
      <div className="col-12 py-5 text-center">
        <Skeleton height={40} width={560} />
      </div>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="col-md-4 col-sm-6 col-12 mb-4">
          <Skeleton height={592} />
        </div>
      ))}
    </>
  );

  const Pagination = () => {
    if (pagination.totalPages <= 1) return null;

    return (
      <nav className="col-12 mt-4" aria-label="Product pagination">
        <ul className="pagination justify-content-center flex-wrap mb-2">
          <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
            >
              Previous
            </button>
          </li>

          {pageNumbers().map((num, index) =>
            num === "..." ? (
              <li key={`ellipsis-${index}`} className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            ) : (
              <li
                key={num}
                className={`page-item ${page === num ? "active" : ""}`}
              >
                <button
                  type="button"
                  className="page-link"
                  onClick={() => goToPage(num)}
                >
                  {num}
                </button>
              </li>
            ),
          )}

          <li
            className={`page-item ${page >= pagination.totalPages ? "disabled" : ""}`}
          >
            <button
              type="button"
              className="page-link"
              onClick={() => goToPage(page + 1)}
              disabled={page >= pagination.totalPages}
            >
              Next
            </button>
          </li>
        </ul>
        <p className="text-center text-muted small mb-0">
          Page {page} of {pagination.totalPages} ({pagination.total} products)
        </p>
      </nav>
    );
  };

  const ShowProducts = () => (
    <>
      <div className="buttons text-center py-4 col-12">
        {CATEGORIES.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            className={`btn btn-sm m-2 ${
              activeCategory === value
                ? "btn-dark"
                : "btn-outline-dark"
            }`}
            onClick={() => handleCategoryChange(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="col-12 text-center py-5">
          <p className="lead text-muted">No products found.</p>
        </div>
      ) : (
        products.map((product) => (
          <div
            key={product.id}
            className="col-md-4 col-sm-6 col-12 mb-4"
          >
            <div className="card text-center h-100">
              <img
                className="card-img-top p-3"
                src={product.image}
                alt={product.title}
                height={300}
              />
              <div className="card-body">
                <h5 className="card-title">
                  {product.title?.length > 12
                    ? `${product.title.substring(0, 12)}...`
                    : product.title}
                </h5>
                <p className="card-text">
                  {product.description?.length > 90
                    ? `${product.description.substring(0, 90)}...`
                    : (product.description ?? "")}
                </p>
              </div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item lead">$ {product.price}</li>
              </ul>
              <div className="card-body">
                <Link
                  to={`/product/${product.id}`}
                  className="btn btn-dark m-1"
                >
                  Buy Now
                </Link>
                <button
                  type="button"
                  className="btn btn-dark m-1"
                  onClick={() => addProduct(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))
      )}

      <Pagination />
    </>
  );

  return (
    <div className="container my-3 py-3">
      <div className="row">
        <div className="col-12">
          <h2 className="display-5 text-center">Latest Products</h2>
          <hr />
        </div>
      </div>
      <div className="row justify-content-center">
        {loading ? <Loading /> : <ShowProducts />}
      </div>
    </div>
  );
};

export default Products;
