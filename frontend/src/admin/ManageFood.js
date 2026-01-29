import React, { useState, useEffect } from "react";
import '../css/ManageFood.css';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import axios from 'axios';
import FoodDetailModal from './FoodDetailModal';

function ManageFood() {
  const { user, isLoading } = useAuth();
  const [searchText, setSearchText] = useState("");
  const [sortOption, setSortOption] = useState('');
  const [filteredSearchResults, setFilteredSearchResults] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [foodDetailModalOpen, setFoodDetailModalOpen] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [detailFood, setDetailFood] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [approvalDetails, setApprovalDetails] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (user) {
          const userId = user.userId;
          const response = await axios.get('http://localhost:5000/api/all_recipes', {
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
            setFilteredSearchResults([]);
          }
        } else {
          console.warn("User is not logged in. Cannot fetch recipes.");
          setError("User is not logged in.");
          setSearchResults([]);
          setFilteredSearchResults([]);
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
      setFilteredSearchResults([]);
      setLoading(false);
    }
  }, [user, isLoading]);

  const fetchFoodDetails = async (item) => {
    setLoading(true);
    setError(null);
    try {
      const id = item.recipe_id;
  
      const [foodDetailResponse, ingredientsResponse, approvalDetailsResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/detail_recipes', { params: { id: id } }),
        axios.get('http://localhost:5000/api/detail_recipes_ingredient', { params: { id: id } }),
        axios.get('http://localhost:5000/api/detail_recipes_approval', { params: { id: id } })
      ]);

      setDetailFood(foodDetailResponse.data[0]);
      setIngredients(ingredientsResponse.data);
      setApprovalDetails(approvalDetailsResponse.data);
  
    } catch (err) {
      console.error('Error fetching food details:', err);
      setError('Error fetching food details');
    } finally {
      setLoading(false);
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

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    const text = e.target.value;
    if (text) {
      const filtered = searchResults.filter((item) => {
        const name = item.name || '';
        return name.toLowerCase().includes(text.toLowerCase());
      });
      setFilteredSearchResults(filtered);
    } else {
      setFilteredSearchResults(searchResults);
    }
  };

  const handleSortChange = (e) => {
    const selectedValue = e.target.value;
    setSortOption(selectedValue);
    let sortedIngredients = [...filteredSearchResults];
    switch (selectedValue) {
      case "nameAsc":
        sortedIngredients.sort((a, b) => a.name.localeCompare(b.name, 'th'));
        break;
      case "nameDesc":
        sortedIngredients.sort((a, b) => b.name.localeCompare(a.name, 'th'));
        break;
      case "ingredientDesc":
        sortedIngredients.sort((a, b) => b.ingredient_count - a.ingredient_count);
        break;
      case "ingredientAsc":
        sortedIngredients.sort((a, b) => a.ingredient_count - b.ingredient_count);
        break;
      default:
        sortedIngredients = [...searchResults];
        break;
    }
    setFilteredSearchResults(sortedIngredients);
  };

  const openFoodDetailModal = (item) => {
    console.log("Opening food detail modal for:", item);
    setSelectedFood(item);
    fetchFoodDetails(item);
    setFoodDetailModalOpen(true);
  };

  const closeFoodDetailModal = () => {
    setFoodDetailModalOpen(false);
  };

  const handleApprovalRequest = async (recipe_id, newStatus) => {
    if (!window.confirm("คุณต้องการแก้ไขสถานะเมนูนี้ใช่หรือไม่?")) {
      return;
    }
    const isGlobal = newStatus === 'อนุมัติ' ? 1 : 0; // Set isGlobal based on newStatus
    const approvalData = {
      status: newStatus,
      detail: '',
      recipe_id: recipe_id,
      acc_id: user.userId,
      is_global: isGlobal // Include is_global in the approvalData
    };
  
    try {
      const approvalResponse = await axios.post('http://localhost:5000/api/add_recipe_approval_admin', approvalData);
  
      if (approvalResponse.status === 201) {
        console.log('Approval request added successfully:', approvalResponse.data);
        window.location.reload(); // Reload the page after successful approval request
      } else {
        console.error('Failed to add approval request:', approvalResponse);
      }
    } catch (error) {
      console.error('Error adding approval request:', error);
    }
  };

  return (
    <div>
      <div className="search-content">
        <div>
          <input
            type="text"
            placeholder="ชื่อเมนูอาหาร"
            value={searchText}
            onChange={handleSearchChange}
          />
        </div>
        <div className="option">
          <h3>เรียงลำดับ</h3>
          <select value={sortOption} onChange={handleSortChange}>
            <option value="">เลือกการเรียงลำดับ</option>
            <option value="nameAsc">เรียงตามชื่อ ก–ฮ</option>
            <option value="nameDesc">เรียงตามชื่อ ฮ-ก</option>
            <option value="ingredientDesc">วัตถุดิบที่ใช้จากมากไปน้อย</option>
            <option value="ingredientAsc">วัตถุดิบที่ใช้จากน้อยไปมาก</option>
          </select>
        </div>
      </div>
      <div className="p-4">
        <Link to={`/admin/add-food`}>
          <button className="add-button">เพิ่มเมนูอาหาร</button>
        </Link>
        <table className="table">
          <thead>
            <tr>
              <th>อาหาร</th>
              <th>ผู้เพิ่มเมนูอาหาร</th>
              <th>สถานะ</th>
              <th>แก้ไข</th>
              <th>ลบ</th>
              <th></th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredSearchResults.map((item) => (
              <tr key={item.id}>
                <td>
                  <button onClick={() => openFoodDetailModal(item)} className="food-name-button">
                    {item.name}
                  </button>
                </td>
                <td>{item.username}</td>
                <td>
                  {(() => {
                    if (item.is_global === 1) {
                      return 'สาธารณะ';
                    } else if (item.latest_status === 'รออนุมัติ') {
                      return item.latest_status;
                    } else {
                      return 'ส่วนตัว';
                    }
                  })()}
                </td>
                <td className="text-center">
                  <Link to={`/admin/food/${item.recipe_id}/edit`}>
                    <button className= "edit-button ">แก้ไข</button>
                  </Link>
                </td>
                <td className="text-center">
                  <button className="delete-button" onClick={() => handleDelete(item.recipe_id)}>
                    ลบ
                  </button>
                </td>
                <td className="text-center">
                  {item.latest_status === 'อนุมัติ' ? (
                    <button onClick={() => handleApprovalRequest(item.recipe_id, 'ถอนอนุมัติ')} className="buttonWithdrawApproval">ถอนอนุมัติ</button>
                  ) : item.latest_status === 'รออนุมัติ' ? (
                    <button onClick={() => handleApprovalRequest(item.recipe_id, 'อนุมัติ')} className="buttonApprova">อนุมัติ</button>
                  ) : null}
                </td>
                <td className="text-center">
                  {item.latest_status !== 'อนุมัติ' && item.latest_status === 'รออนุมัติ' ? (
                    <button onClick={() => handleApprovalRequest(item.recipe_id, 'ไม่อนุมัติ')} className="buttonWithdrawApproval">ไม่อนุมัติ</button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {foodDetailModalOpen && (
          <FoodDetailModal
            detailFood={detailFood}
            ingredients={ingredients}
            user={user}
            handleDelete={handleDelete}
            closeFoodDetailModal={closeFoodDetailModal} // Correct prop name
          />
        )}
      </div>
    </div>
  );
}

export default ManageFood;