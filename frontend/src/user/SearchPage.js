import React, { useState, useEffect } from 'react';
import '../css/Search.css';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencilAlt } from '@fortawesome/free-solid-svg-icons';
import useAuth from '../hooks/useAuth'; 
import axios from 'axios';

function SearchPage() {
  const { user, isLoading } = useAuth();
  const [searchText, setSearchText] = useState("");
  const [ingredientSearchText, setIngredientSearchText] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sortOption, setSortOption] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [filteredSearchResults, setFilteredSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [allIngredients, setAllIngredients] = useState([]);
  const [allIngredientsLoading, setAllIngredientsLoading] = useState(true); // Initialize to true
  const [allIngredientsError, setAllIngredientsError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        if (user) {
          const userId = user.userId;

          const response = await axios.get('http://localhost:5000/api/recipes', {
            params: {
              acc_id: userId,
            },
          });

          const data = response.data;

          if (Array.isArray(data)) {
            setSearchResults(data);
            setFilteredSearchResults(data);
          } else if (data && typeof data === 'object') {
            setSearchResults([data]);
            setFilteredSearchResults([data]);
          } else {
            console.error("Unexpected data format from backend:", data);
            setError("Unexpected data format from backend.");
            setSearchResults([]);
          }
        } else {
          console.warn("User is not logged in. Cannot fetch recipes.");
          setError("User is not logged in.");
          setSearchResults([]);
        }
      } catch (err) {
        setError(err);
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!isLoading && user) {
      fetchData();
    } else if (!isLoading && !user) {
      console.warn("User is not logged in. Cannot fetch recipes.");
      setError("User is not logged in.");
      setSearchResults([]);
      setLoading(false);
    }
  }, [user, isLoading]);

  useEffect(() => {
    const fetchAllIngredients = async () => {
      setAllIngredientsLoading(true); 
      setAllIngredientsError(null);     

      try {
        const allIngredientsResponse = await axios.get('http://localhost:5000/api/all_ingredient');
        const allIngredientsData = allIngredientsResponse.data;

        if (Array.isArray(allIngredientsData)) {
          setAllIngredients(allIngredientsData);
        } else {
          console.error("Unexpected data format from backend:", allIngredientsData);
          setAllIngredientsError("Unexpected data format from backend.");
          setAllIngredients([]);
        }
      } catch (error) {
        setAllIngredientsError(error);
        console.error('Error fetching all ingredients:', error);
      } finally {
        setAllIngredientsLoading(false);
      }
    };

    fetchAllIngredients();
  }, []);

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
  };

  const handleSearchInputChange = (event) => {
    setIngredientSearchText(event.target.value);

    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddIngredient();
    }
  };

  const handleDelete = async (recipeId) => {
    if (!window.confirm("คุณต้องการลบเมนูนี้ใช่หรือไม่?")) {
      return;
    }
    try {
      const response = await axios.delete('http://localhost:5000/api/delete_recipe', {
        data: { recipe_id: recipeId }
      });
      if (response.status === 200) {
        console.log('Recipe deleted successfully');
        // Optionally, update the UI after successful deletion
        setSearchResults(searchResults.filter(recipe => recipe.recipe_id !== recipeId));
        setFilteredSearchResults(filteredSearchResults.filter(recipe => recipe.recipe_id !== recipeId));
      } else {
        console.error('Failed to delete recipe:', response);
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  const handleAddIngredient = () => {
    if (ingredientSearchText.trim() && !selectedIngredients.includes(ingredientSearchText.trim())) {
      setSelectedIngredients([...selectedIngredients, ingredientSearchText.trim()]);
      console.log('selectedIngredients', selectedIngredients);  
      setIngredientSearchText("");
    }
  };

  const handleRemoveIngredient = (index) => {
    const newSelectedIngredients = selectedIngredients.filter((_, i) => i !== index);
    setSelectedIngredients(newSelectedIngredients);
  };

  const handleClearFilters = () => {
    // ล้าง Checkbox
    setFilters({
      public: false,
      private: false,
    });
    
    setSearchText('');

    // ล้าง Radio button
    setSelectedFilter(null);
  
    // ล้าง selectedIngredients (ถ้าจำเป็น)
    setSelectedIngredients([]);

    // ล้างค่า Sort
    setSortOption('');

    // รีเซ็ต filteredSearchResults ให้เหมือนกับ searchResults
    setFilteredSearchResults(searchResults);
  };

  const [filters, setFilters] = useState({
    // public: false,
    private: false,
  });

  const handleFilterChange = (e) => {
    const { name, checked } = e.target;
    setFilters({ ...filters, [name]: checked });
    setSortOption('');
    setFilteredSearchResults(filteredSearchResults);
  };

  const handleRadioChange = (e) => {
    setSelectedFilter(e.target.value);
    setSelectedIngredients([]);
    setSortOption('');
    setFilteredSearchResults(searchResults);
  };

  const filteredIngredients = filteredSearchResults.filter((recipe) => {
    if (!recipe || typeof recipe !== 'object') {
      return false; // Skip this recipe if it's invalid
    }

    console.log('recipe', recipe);
    const recipeNameLower = recipe.recipe_name ? recipe.recipe_name.toLowerCase() : '';
    const searchTextLower = searchText.toLowerCase();

    if (searchText && !recipeNameLower.includes(searchTextLower)) {
      return false; // Skip if it doesn't match the search text
    }
  
    // Check for the existence of properties before accessing them
    console.log('recipe.is_global', recipe.is_global);
    // const isPublic = recipe.is_global === 'Global' || recipe.is_global === 'public' ; // Handle potential undefined owned
    const isPrivate = recipe.is_global !== 'Global' && recipe.is_global !== 'public'; // Handle potential undefined owned
    
    // Now use the safe variables in your filtering logic
    // if (filters.public && filters.private) {
    //   <label>
    //   <input
    //     type="checkbox"
    //     name="public"
    //     checked={filters.public}
    //     onChange={handleFilterChange}
    //   />
    //   สาธารณะ
    // </label>
    if (filters.public && filters.private) {
      return recipe;
    } else if (filters.private) {
      return isPrivate;
    } else {
      return true;
    }
  }).filter((recipe) => {
    if (selectedFilter === 'ready-to-cook') {
      return recipe.match_score >= 1;
    } else if (selectedFilter === 'match-ingredients') {
      return recipe.match_score >= 0.5 || recipe.match_score >= 1;
    } else if (selectedFilter === 'search-by-ingredient') {
      return selectedIngredients.every((selectedIngredient) => {
        const ingredient = allIngredients.find(
          (item) => item.ingredients_name === selectedIngredient
        );
        console.log('selectedIngredient', selectedIngredient);
        console.log('ingredient', ingredient);
        console.log('allIngredients', allIngredients);
        if (ingredient) {
          return recipe.ing_alias_id.split(',').map(id => parseInt(id, 10)).includes(ingredient.ing_alias_id);
        }
        return false;
      });
    } else {
      return true;
    }
  });

  const handleSortChange = (e) => {
    const selectedValue = e.target.value;
    setSortOption(selectedValue);

    if (!selectedValue) {
      // Reset to the original search results if no sort option is selected
      setFilteredSearchResults(searchResults);
      return;
    }

    // Create a copy of the filteredIngredients array to avoid mutating the original
    let sortedIngredients = [...filteredIngredients];

    switch (selectedValue) {
      case "mostReady":
        sortedIngredients.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
        break;
      case "leastReady":
        sortedIngredients.sort((a, b) => (a.match_score || 0) - (b.match_score || 0));
        break;
      case "nameAsc":
        sortedIngredients.sort((a, b) => a.recipe_name.localeCompare(b.recipe_name, 'th'));
        break;
      case "nameDesc":
        sortedIngredients.sort((a, b) => b.recipe_name.localeCompare(a.recipe_name, 'th'));
        break;
      case "ingredientDesc":
        sortedIngredients.sort((a, b) => (b.total_ingredients || 0) - (a.total_ingredients || 0));
        break;
      case "ingredientAsc":
        sortedIngredients.sort((a, b) => (a.total_ingredients || 0) - (b.total_ingredients || 0));
        break;
      default:
        setFilteredSearchResults(filteredSearchResults);
        break;
    }
    
    // Update the filteredSearchResults state with the sorted array
    setFilteredSearchResults(sortedIngredients);
  };

  return (
    <div>
      <div className="search-content">
        <input
          type="text"
          placeholder="ชื่อเมนูอาหาร"
          value={searchText}
          onChange={handleSearchChange}
          className="search-content-input" 
        />   
      </div>
      <div className="search-page">
        <aside className="filters">
          <h3 className='h3 '>ตัวกรอง</h3>
          <p onClick={handleClearFilters} style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}>
        เคลียร์ฟิลเตอร์
      </p>
          <hr className='hr'/>
          <h3 className='h3 '>ประเภทของเมนูอาหาร</h3>
          <label>
            <input
              type="checkbox"
              name="private"
              checked={filters.private}
              onChange={handleFilterChange}
            />
            เมนูอาหารของฉัน
          </label>
          <hr className='hr'/>
          <h3 className='h3 '>วัตถุดิบ</h3>
          <form>
            <label>
              <input
                type="radio"
                name="filter"
                value="ready-to-cook"
                checked={selectedFilter === "ready-to-cook"}
                onChange={handleRadioChange}
              />
              Ready to cook <br />(พร้อมสำหรับการทำอาหาร)
            </label>
            <label>
              <input
                type="radio"
                name="filter"
                value="match-ingredients"
                checked={selectedFilter === "match-ingredients"}
                onChange={handleRadioChange}
              />
              Match your ingredients <br />(ค้นหาเมนูที่ตรงกับวัตถุดิบของคุณ)
            </label>
            <label>
              <input
                type="radio"
                name="filter"
                value="search-by-ingredient"
                checked={selectedFilter === "search-by-ingredient"}
                onChange={handleRadioChange}
              />
              ค้นหาตามชื่อวัตถุดิบ
            </label>
            {selectedFilter === "search-by-ingredient" && (
              <div>
                <input
                  type="text"
                  placeholder="ชื่อวัตถุดิบ(เลือกจากลิสต์)..."
                  list="all_ingredient"
                  value={ingredientSearchText}
                  onChange={handleSearchInputChange}
                  onKeyDown={handleSearchInputChange}
                  className="option-select"
                />
                <datalist id="all_ingredient">
                  {allIngredientsLoading ? (
                    <option>กำลังโหลดข้อมูล...</option>
                  ) : allIngredientsError ? (
                    <option>เกิดข้อผิดพลาด: {allIngredientsError.message}</option>
                  ) : (
                    allIngredients.map((all_ingredient) => (
                      <option key={all_ingredient.ingredients_id} value={all_ingredient.ingredients_name} />
                    ))
                  )}
                </datalist>
                <div>
                  {selectedIngredients.map((ingredient, index) => (
                    <li key={index}>
                      {ingredient}
                      <span className="remove-ingredient" onClick={() => handleRemoveIngredient(index)}>
                        &times;
                      </span>
                    </li>
                  ))}
                </div>
              </div>
            )}
          </form>
        </aside>
        <main>
          <ul>
            {filteredIngredients.length > 0 ? (
              filteredIngredients.map((recipe) => (
                <li key={recipe.recipe_id} className='list'>
                  <img src={`/images/${recipe.image_name}`} className="styled-image" />
                  <br/>
                  <Link to={`/food/${recipe.recipe_id}`}>{recipe.recipe_name} by {recipe.owned}</Link>
                  {recipe.is_global !== 'Global' && ( // Conditionally render edit link and delete button
                    <>
                    <Link to={`/food/${recipe.recipe_id}/edit`} style={{ marginLeft: '10px' }}>
                      <FontAwesomeIcon icon={faPencilAlt} />
                    </Link>
                    <button
                      onClick={() => handleDelete(recipe.recipe_id)}
                      style={{ marginLeft: '10px', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <span className="remove-ingredient">
                        &times;
                      </span>
                    </button>
                     </>
                  )}
                </li>
              ))
            ) : (
              <p>No recipes found.</p>
            )}
          </ul>
        </main>
        <div >
          <h3 className='h3 '>เรียงลำดับ</h3>
          <select value={sortOption} onChange={handleSortChange} className='optionSort' >
            <option value="" >เลือกการเรียงลำดับ</option>
            {selectedFilter === "match-ingredients" && (
              <>
                <option value="mostReady">พร้อมทำอาหารมากที่สุด</option>
                <option value="leastReady">พร้อมทำอาหารน้อยที่สุด</option>
              </>
            )}
            <option value="nameAsc">เรียงตามชื่อ ก–ฮ</option>
            <option value="nameDesc">เรียงตามชื่อ ฮ-ก</option>
            <option value="ingredientDesc">วัตถุดิบที่ใช้จากมากไปน้อย</option>
            <option value="ingredientAsc">วัตถุดิบที่ใช้จากน้อยไปมาก</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default SearchPage;