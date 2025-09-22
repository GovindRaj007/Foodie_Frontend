import React, { useState, useEffect } from "react";
import { url } from "../api";
import { Link } from "react-router-dom";
import FoodieLogo from './FoodieLogo.png';

const FirmCollections = () => {
  const [firmData, setFirmData] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [activeCategory, setActiveCategory] = useState("All");

  const firmDataHandler = async () => {
    try {
      const response = await fetch(`${url}/api/vendor/all-vendors`);
      const newFirmData = await response.json();
      setFirmData(Array.isArray(newFirmData) ? newFirmData : []);
      console.log("Fetched firm data: ", newFirmData);
    } catch (error) {
      alert("Firm Data not fetched");
      console.error("Error fetching firm data: ", error);
    }
  };

  useEffect(() => {
    firmDataHandler();
  }, []);

  const filterHandler = (region, category) => {
    setSelectedRegion(region);
    setActiveCategory(category);
  };

  return (
    <>
      <h3>Restaurants with online food delivery</h3>
      <div className="filterButtons">
        <button
          onClick={() => filterHandler("All", "All")}
          className={activeCategory === "All" ? 'activeButton' : ''}
        >
          All
        </button>
        <button
          onClick={() => filterHandler("South-Indian", "South-Indian")}
          className={activeCategory === "South-Indian" ? 'activeButton' : ''}
        >
          South-Indian
        </button>
        <button
          onClick={() => filterHandler("North-Indian", "North-Indian")}
          className={activeCategory === "North-Indian" ? 'activeButton' : ''}
        >
          North-Indian
        </button>
        <button
          onClick={() => filterHandler("Chinese", "Chinese")}
          className={activeCategory === "Chinese" ? 'activeButton' : ''}
        >
          Chinese
        </button>
        <button
          onClick={() => filterHandler("Bakery", "Bakery")}
          className={activeCategory === "Bakery" ? 'activeButton' : ''}
        >
          Bakery
        </button>
      </div>
      <section className="firmSection">
        {Array.isArray(firmData) && firmData.map((item) => {
          if (selectedRegion === "All" || (item.category && item.category.includes(selectedRegion))) {
            const imageUrl = FoodieLogo;
            return (
              <Link
                key={item.id}
                to={`/products/${item.id}/${item.name}`}
                className="link"
              >
                <div className="zoomEffect">
                  <div className="firmGroupBox">
                    <div className="firmGroup">
                      <img
                        src={imageUrl}
                        alt={item.name}
                        onError={(e) => e.target.src = FoodieLogo}
                      />
                      <h4>{item.name}</h4>
                    </div>
                  </div>
                </div>
              </Link>
            );
          }
          return null;
        })}
      </section>
    </>
  );
};

export default FirmCollections;