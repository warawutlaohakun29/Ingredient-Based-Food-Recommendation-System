import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import axios from 'axios';
import '../css/ManageIngredient.css';

function ManageIngredient() {
  const { user, isLoading } = useAuth();
  const [searchText, setSearchText] = useState("");
  const [sortOption, setSortOption] = useState('');
  const [filteredSearchResults, setFilteredSearchResults] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ingredient, setIngredient] = useState('');
  const [allIngredients, setAllIngredients] = useState([]);
  const [allIngredientsLoading, setAllIngredientsLoading] = useState(true);
  const [allIngredientsError, setAllIngredientsError] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newIngredient, setNewIngredient] = useState({ ingredient_name: '', unit: '', ing_alias_id: '' });
  const [addIngredientName, setAddIngredientName] = useState('');
  const [editIngredientName, setEditIngredientName] = useState('');

  const fetchAllIngredients = async () => {
    setLoading(true);
    setAllIngredientsError(null);

    try {
      const allIngredientsResponse = await axios.get('http://localhost:5000/api/all_ingredient');
      const allIngredientsData = allIngredientsResponse.data;

      if (Array.isArray(allIngredientsData)) {
        setAllIngredients(allIngredientsData);
        setSearchResults(allIngredientsData);
        setFilteredSearchResults(allIngredientsData);
      } else {
        console.error("Unexpected data format from backend:", allIngredientsData);
        setAllIngredientsError("Unexpected data format from backend.");
        setAllIngredients([]);
      }
    } catch (error) {
      setAllIngredientsError(error);
      console.error('Error fetching all ingredients:', error);
    } finally {
      setLoading(false);
      setAllIngredientsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllIngredients();
  }, []);

  const handleIngredientChange = (event) => {
    const value = event.target.value;
    setIngredient(value);

    const selectedIngredient = allIngredients.find(
      (item) => item.ingredients_name === value
    );

    if (selectedIngredient) {
      setSelectedUnit(selectedIngredient.unit);
      setNewIngredient({
        ...newIngredient,
        ing_alias_id: selectedIngredient.ing_alias_id
      });
    } else {
      setSelectedUnit('');
      setNewIngredient({
        ...newIngredient,
        ing_alias_id: ''
      });
    }
  };

  const handleAddIngredientChange = (event) => {
    const value = event.target.value;

    const selectedIngredient = allIngredients.find(
      (item) => item.ingredients_name === value
    );

    if (selectedIngredient) {
      setSelectedUnit(selectedIngredient.unit);
      setNewIngredient({
        ...newIngredient,
        ingredient_name: value,
        unit: selectedIngredient.unit,
        ing_alias_id: selectedIngredient.ing_alias_id
      });
    } else {
      setSelectedUnit('');
      setNewIngredient({
        ...newIngredient,
        ingredient_name: value,
        unit: '',
        ing_alias_id: ''
      });
    }
  };

  const handleEdit = (item) => {
    setEditingItem({
      ...item,
      alias_ingredient: allIngredients.find(
        (ingredient) => ingredient.ing_alias_id === item.ing_alias_id
      )?.ingredients_name || ''
    });
    setEditModalOpen(true);
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditingItem((prevItem) => ({
      ...prevItem,
      [name]: value,
    }));
  };

  const handleSaveEdit = async () => {

    const nameRegex = /^[a-zA-Z0-9\u0E00-\u0E7F\s]+$/; // Allows alphanumeric, Thai characters, and spaces
    if (!nameRegex.test(editingItem.ingredients_name)) {
      alert('ชื่อวัตถุดิบต้องไม่มีอักขระพิเศษ');
      return;
    }

    if (editingItem.ingredients_name.length > 100) {
      alert('ชื่อวัตถุดิบต้องมีความยาวไม่เกิน 100 ตัวอักษร');
      return;
    }

    if (!nameRegex.test(editingItem.unit)) {
      alert('หน่วยวัดต้องไม่มีอักขระพิเศษ');
      return;
    }

    if (editingItem.unit.length > 50) {
      alert('หน่วยวัดต้องมีความยาวไม่เกิน 50 ตัวอักษร');
      return;
    }

    if ( !editingItem.ingredients_name || !editingItem.unit || !editIngredientName ) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const selectedIngredient = allIngredients.find(
      (item) => item.ingredients_name === editingItem.ingredients_name
    );

    if (selectedIngredient && !(selectedIngredient !== editingItem.ingredients_name)) {
      alert('มีวัตถุดิบประเภทนี้แล้ว');
      return;
    }
    
    // Find the selected ingredient alias object
    const selectedIngredientAliasEdit = allIngredients.find(
      (item) => item.ingredients_name === editIngredientName
    );
  
    let aliasId = null; // Default to null if no alias is selected
    if (editIngredientName === "ไม่มี") {
      aliasId = selectedIngredient.ingredients_id;
    }
    else if (selectedIngredientAliasEdit) {
      aliasId = selectedIngredientAliasEdit.ing_alias_id;
    } else {
      aliasId = editingItem.ing_alias_id;
    }
  
    // รวบรวมข้อมูลและส่งไปยัง Backend
    const data = {
      ingredients_name: editingItem.ingredients_name,
      unit: editingItem.unit,
      ing_alias_id: aliasId,
      ingredients_id: editingItem.ingredients_id // Use the existing ingredients_id
    };
    console.log('Data to be sent:', data);
  
    try {
      const response = await axios.put('http://localhost:5000/api/update_ingredient', data);
  
      if (response.status >= 200 && response.status < 300) {
        console.log('Ingredient updated successfully:', response.data);
        // Update local state (assuming response.data contains the updated ingredient)
        setAllIngredients(prevIngredients =>
          prevIngredients.map(item =>
            item.ingredients_id === data.ingredients_id ? response.data : item
          )
        );
        setSearchText('');
        setEditModalOpen(false);
        setEditingItem(null);
        await fetchAllIngredients();
      } else {
        console.error('Failed to update ingredient:', response);
        alert(`Failed to update ingredient. Status: ${response.status}.  Please check the console for details.`);
        setSearchText('');
        setEditModalOpen(false);
        setEditingItem(null);
      }
    } catch (error) {
      console.error('Error updating ingredient:', error);
      alert(`Error updating ingredient: ${error.message}. Please check the console for details.`);
      setSearchText('');
      setEditModalOpen(false);
      setEditingItem(null);
    }
  };

  const handleCancelEdit = () => {
    setIngredient('');
    setEditModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveAdd = async () => {
    // Find the selected ingredient object
    const selectedIngredient = allIngredients.find(
      (item) => item.ingredients_name === newIngredient.ingredient_name
    );

    const nameRegex = /^[a-zA-Z0-9\u0E00-\u0E7F\s]+$/; // Allows alphanumeric, Thai characters, and spaces
    if (!nameRegex.test(newIngredient.ingredient_name)) {
      alert('ชื่อวัตถุดิบต้องไม่มีอักขระพิเศษ');
      return;
    }

    if (newIngredient.ingredient_name.length > 100) {
      alert('ชื่อวัตถุดิบต้องมีความยาวไม่เกิน 100 ตัวอักษร');
      return;
    }

    if (!nameRegex.test(newIngredient.unit)) {
      alert('หน่วยวัดต้องไม่มีอักขระพิเศษ');
      return;
    }

    if (newIngredient.unit.length > 50) {
      alert('หน่วยวัดต้องมีความยาวไม่เกิน 50 ตัวอักษร');
      return;
    }

    if ( !newIngredient.ingredient_name || !newIngredient.unit || !addIngredientName ) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const selectedIngredientAlias = allIngredients.find(
      (item) => item.ingredients_name === addIngredientName
    );

    if (selectedIngredient) {
      alert('คุณมีวัตถุดิบประเภทนี้แล้ว');
      return;
    }

    // Check if the ingredient already exists in filteredSearchResults
    const ingredientExists = filteredSearchResults.some(
      (item) => item.ingredients_id === newIngredient.ingredients_id
    );

    if (ingredientExists) {
      alert('คุณมีวัตถุดิบประเภทนี้แล้ว');
      return;
    }

    // รวบรวมข้อมูลและส่งไปยัง Backend
    const data = {
      ingredients_name: newIngredient.ingredient_name, 
      unit: newIngredient.unit, 
      acc_id: user.userId,
      ing_alias_id: selectedIngredientAlias ? selectedIngredientAlias.ing_alias_id : ''
    };
    console.log('Data to be sent:', data);

    try {

      const response = await axios.post('http://localhost:5000/api/add_ingredients', data);



      if (response.status === 201) {
        console.log('User ingredient added successfully:', response.data);
        // Optionally, update the local state to reflect the new ingredient
        // and close the modal
        setAddModalOpen(false);
        setNewIngredient({ ingredient_name: '', unit: '', ing_alias_id: '' });
        setAddIngredientName('');
        setSearchText('');
        await fetchAllIngredients(); // Reload the data after successful addition
      } else {
        console.error('Failed to add user ingredient:', response);
        setAddModalOpen(false);
        setNewIngredient({ ingredient_name: '', unit: '', ing_alias_id: '' });
        setAddIngredientName('');
        setSearchText('');
      }
    } catch (error) {
      console.error('Error adding user ingredient:', error);
      setAddModalOpen(false);
      setNewIngredient({ ingredient_name: '', unit: '', ing_alias_id: '' });
      setAddIngredientName('');
      setSearchText('');
    }
  };

  const handleDelete = async (ingredient_id) => {
    if (!window.confirm("คุณต้องการลบวัตถุดิบนี้ใช่หรือไม่?")) {
      return;
    }
    console.log('ingredient_id:', ingredient_id);
    try {
      const data = {
        ingredients_id: ingredient_id,
      };
      console.log('Data to be sent:', data);

      const response = await axios.delete('http://localhost:5000/api/delete_ingredients', { data });

      if (response.status === 200) {
        console.log('User ingredient deleted successfully:', response.data);
        await fetchAllIngredients(); // Reload the data after successful deletion
      } else {
        console.error('Failed to delete user ingredient:', response);
        // Handle error - show a message to the user
      }
    } catch (error) {
      console.error('Error deleting user ingredient:', error);
      // Handle error - show a message to the user
    }
  };

  const handleCancelAdd = () => {
    setAddModalOpen(false);
    setNewIngredient({ ingredient_name: '', unit: '', ing_alias_id: '' });
    setAddIngredientName('');
  };

  const handleAdd = () => {
    setAddModalOpen(true);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    const text = e.target.value;
    if (text) {
      const filtered = searchResults.filter((item) => {
        const ingredients_name = item.ingredients_name || '';
        return ingredients_name.toLowerCase().includes(text.toLowerCase());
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
        sortedIngredients.sort((a, b) => a.ingredients_name.localeCompare(b.ingredients_name, 'th'));
        break;
      case "nameDesc":
        sortedIngredients.sort((a, b) => b.ingredients_name.localeCompare(a.ingredients_name, 'th'));
        break;
      default:
        setFilteredSearchResults(searchResults);
        break;
    }
    setFilteredSearchResults(sortedIngredients);
  };

  return (
    <div>
      <div className="search-content">
        <div >
          <input
            type="text"
            placeholder="ชื่อวัตถุดิบ"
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
          </select>
        </div>
      </div>
      <div className="p-4">
        <div>
          <button className="add-button" onClick={handleAdd}>
            เพิ่มวัตถุดิบ
          </button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>วัตถุดิบ</th>
              <th>หน่วยวัด</th>
              <th>ผู้เพิ่มวัตถุดิบ</th>
              <th>แก้ไข</th>
              <th>ลบ</th>
            </tr>
          </thead>
          <tbody>
            {filteredSearchResults.map((ingredient) => (
              <tr key={ingredient.ingredients_id}>
                <td>{ingredient.ingredients_name}</td>
                <td>{ingredient.unit}</td>
                <td>{ingredient.username}</td>
                <td className="text-center">
                  <button className="edit-button" onClick={() => handleEdit(ingredient)}>
                    แก้ไข
                  </button>
                </td>
                <td className="text-center">
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(ingredient.ingredients_id)}
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {editModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2 className="modal-title">แก้ไขวัตถุดิบ</h2>
              <div className="modal-form">
                <div>
                  <label className="modal-label">ชื่อวัตถุดิบ</label>
                  <input
                    type="text"
                    name="ingredients_name"
                    value={editingItem.ingredients_name}
                    onChange={handleEditChange}
                    className="modal-input"
                  />
                </div>
                <div>
                  <label className="modal-label">หน่วยวัด</label>
                  <input
                    type="text"
                    name="unit"
                    value={editingItem.unit}
                    onChange={handleEditChange}
                    className="modal-input"
                  />
                </div>
                <label className="modal-label">ชื่อวัตถุดิบอื่นๆ</label>
                  <input
                    type="text"
                    placeholder="ชื่อวัตถุดิบ(เลือกจากลิสต์)..."
                    list="alias_ingredient"
                    value={editIngredientName.alias_ingredient}
                    onChange={(e) => setEditIngredientName(e.target.value)}
                    className="modal-input"
                  />
                <datalist id="alias_ingredient">
                  <option value="ไม่มี">ไม่มี</option>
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
                  <label className="modal-label">ชื่อวัตถุดิบอื่นๆ</label>
                  <ul>
                    {allIngredients
                      .filter(
                        (ingredient) =>
                          ingredient.ing_alias_id === editingItem.ing_alias_id &&
                          ingredient.ingredients_name !== editingItem.ingredients_name // กรองไม่ให้แสดงชื่อที่ซ้ำ
                      )
                      .map((ingredient) => (
                        <li key={ingredient.ingredients_id}>{ingredient.ingredients_name}</li>
                      ))}
                  </ul>
                </div>
              </div>
              <div className="modal-buttons">
                <button className="modal-save-button" onClick={handleSaveEdit}>
                  บันทึก
                </button>
                <button className="modal-cancel-button" onClick={handleCancelEdit}>
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}

        {addModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2 className="modal-title">เพิ่มวัตถุดิบ</h2>
              <div className="modal-form">
                <label className="modal-label">ชื่อวัตถุดิบ</label>
                <input
                  type="text"
                  placeholder="ชื่อวัตถุดิบ"
                  value={newIngredient.ingredient_name}
                  onChange={handleAddIngredientChange}
                  className="modal-input"
                />
                <label className="modal-label">หน่วยวัด</label>
                <input
                  type="text"
                  name="quantity"
                  placeholder="หน่วยวัด"
                  value={newIngredient.unit}
                  onChange={(e) => setNewIngredient({ ...newIngredient, unit: e.target.value })}
                  className="modal-input"
                />
                <label className="modal-label">ชื่อวัตถุดิบอื่นๆ</label>
                  <input
                    type="text"
                    placeholder="ชื่อวัตถุดิบ(เลือกจากลิสต์)..."
                    list="alias_ingredient"
                    value={addIngredientName}
                    onChange={(e) => setAddIngredientName(e.target.value)}
                    className="modal-input"
                  />
                <datalist id="alias_ingredient">
                  <option value="ไม่มี">ไม่มี</option>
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
              </div>
              <div className="modal-buttons">
                <button className="modal-save-button" onClick={handleSaveAdd}>บันทึก</button>
                <button className="modal-cancel-button" onClick={handleCancelAdd}>
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageIngredient;