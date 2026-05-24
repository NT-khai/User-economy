import React, { useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";
import { Link, useParams } from "react-router-dom";
import Marquee from "react-fast-marquee";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { setCart } from "../redux/action";
import { addCartItem, isLoggedIn } from "../api/cart";

import { Footer, Navbar } from "../components";

const API_URL = "http://localhost:3000";

const normalizeProduct = (item) => ({
  ...item,
  price: Number(item.price),
});

const Product = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);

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

  useEffect(() => {
    let cancelled = false;

    const getProduct = async () => {
      setLoading(true);
      setLoading2(true);
      setSimilarProducts([]);

      try {
        const response = await fetch(`${API_URL}/products/${id}`);
        if (!response.ok) throw new Error("Product not found");
        const data = normalizeProduct(await response.json());
        if (cancelled) return;

        setProduct(data);
        setLoading(false);

        if (data.category) {
          const response2 = await fetch(
            `${API_URL}/products?category=${encodeURIComponent(data.category)}&limit=5`,
          );
          if (response2.ok) {
            const data2 = await response2.json();
            const items = (data2.data ?? data2)
              .map(normalizeProduct)
              .filter((item) => String(item.id) !== String(id));
            if (!cancelled) setSimilarProducts(items);
          }
        }
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoading2(false);
        }
      }
    };

    getProduct();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const Loading = () => {
    return (
      <>
        <div className="container my-5 py-2">
          <div className="row">
            <div className="col-md-6 py-3">
              <Skeleton height={400} width={400} />
            </div>
            <div className="col-md-6 py-5">
              <Skeleton height={30} width={250} />
              <Skeleton height={90} />
              <Skeleton height={40} width={70} />
              <Skeleton height={50} width={110} />
              <Skeleton height={120} />
              <Skeleton height={40} width={110} inline={true} />
              <Skeleton className="mx-3" height={40} width={110} />
            </div>
          </div>
        </div>
      </>
    );
  };

  const ShowProduct = () => {
    if (!product) {
      return (
        <div className="container my-5 py-2 text-center">
          <p className="lead">Product not found.</p>
          <Link to="/product" className="btn btn-dark">
            Back to Products
          </Link>
        </div>
      );
    }

    return (
      <>
        <div className="container my-5 py-2">
          <div className="row">
            <div className="col-md-6 col-sm-12 py-3">
              <img
                className="img-fluid"
                src={product.image}
                alt={product.title}
                width="400px"
                height="400px"
              />
            </div>
            <div className="col-md-6 col-md-6 py-5">
              <h4 className="text-uppercase text-muted">{product.category}</h4>
              <h1 className="display-5">{product.title}</h1>
              <p className="lead">
                {product.rating_rate != null && (
                  <>
                    {Number(product.rating_rate)} <i className="fa fa-star"></i>
                    {product.rating_count != null && (
                      <span className="text-muted ms-2">
                        ({product.rating_count} reviews)
                      </span>
                    )}
                  </>
                )}
              </p>
              <h3 className="display-6  my-4">${product.price}</h3>
              <p className="lead">{product.description}</p>
              <button
                className="btn btn-outline-dark"
                onClick={() => addProduct(product)}
              >
                Add to Cart
              </button>
              <Link to="/cart" className="btn btn-dark mx-3">
                Go to Cart
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  };

  const Loading2 = () => {
    return (
      <>
        <div className="my-4 py-4">
          <div className="d-flex">
            <div className="mx-4">
              <Skeleton height={400} width={250} />
            </div>
            <div className="mx-4">
              <Skeleton height={400} width={250} />
            </div>
            <div className="mx-4">
              <Skeleton height={400} width={250} />
            </div>
            <div className="mx-4">
              <Skeleton height={400} width={250} />
            </div>
          </div>
        </div>
      </>
    );
  };

  const ShowSimilarProduct = () => {
    return (
      <>
        <div className="py-4 my-4">
          <div className="d-flex">
            {similarProducts.map((item) => {
              return (
                <div key={item.id} className="card mx-4 text-center">
                  <img
                    className="card-img-top p-3"
                    src={item.image}
                    alt="Card"
                    height={300}
                    width={300}
                  />
                  <div className="card-body">
                    <h5 className="card-title">
                      {item.title?.length > 15
                        ? `${item.title.substring(0, 15)}...`
                        : item.title}
                    </h5>
                  </div>
                  {/* <ul className="list-group list-group-flush">
                    <li className="list-group-item lead">${product.price}</li>
                  </ul> */}
                  <div className="card-body">
                    <Link
                      to={"/product/" + item.id}
                      className="btn btn-dark m-1"
                    >
                      Buy Now
                    </Link>
                    <button
                      className="btn btn-dark m-1"
                      onClick={() => addProduct(item)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };
  return (
    <>
      <Navbar />
      <div className="container">
        <div className="row">{loading ? <Loading /> : <ShowProduct />}</div>
        <div className="row my-5 py-5">
          <div className="d-none d-md-block">
            <h2 className="">You may also Like</h2>
            <Marquee pauseOnHover={true} pauseOnClick={true} speed={50}>
              {loading2 ? <Loading2 /> : <ShowSimilarProduct />}
            </Marquee>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Product;
