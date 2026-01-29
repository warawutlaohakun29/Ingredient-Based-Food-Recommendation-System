import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import axios from 'axios';
import '../css/IngredientPage.css';

function IngredientPage() {
    const { user, isLoading } = useAuth();
    const [searchText, setSearchText] = useState("");
    const [sortOption, setSortOption] = useState('');
    const [filteredSearchResults, setFilteredSearchResults] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [ingredient, setIngredient] = useState('');
    const [quantity, setQuantity] = useState('');
    const [quantityAdd, setQuantityAdd] = useState('');
    const [allIngredients, setAllIngredients] = useState([]);
    const [allIngredientsLoading, setAllIngredientsLoading] = useState(true);
    const [allIngredientsError, setAllIngredientsError] = useState(null);
    const [selectedUnit, setSelectedUnit] = useState('');
    const [addModalOpen, setAddModalOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            if (user) {
                const userId = user.userId;

                const response = await axios.get('http://localhost:5000/api/user_ingredient', {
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

    useEffect(() => {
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

    const handleIngredientChange = (event) => {
        setIngredient(event.target.value);

        const selectedIngredient = allIngredients.find(
            (item) => item.ingredients_name === event.target.value
        );

        if (selectedIngredient) {
            setSelectedUnit(selectedIngredient.unit);
        } else {
            setSelectedUnit(''); // ถ้าไม่พบวัตถุดิบ ให้เคลียร์ค่าหน่วยวัด
        }
    };

    const handleQuantityChangeAdd = (event) => {
      setQuantityAdd(event.target.value);
    };

    const handleQuantityChange = async (ingredients_id, newQuantity) => {
        setQuantity(newQuantity);

        try {
            const data = {
                quantity: parseInt(newQuantity, 10),
                ingredients_id: ingredients_id,
                acc_id: user.userId,
            };
            console.log('Data to be sent:', data);

            const response = await axios.put('http://localhost:5000/api/update_user_ingredient', data);

            if (response.status === 200) {
                console.log('User ingredient updated successfully:', response.data);
                await fetchData(); // Reload the data after successful update
            } else {
                console.error('Failed to update user ingredient:', response);
                // Handle error - show a message to the user
            }
        } catch (error) {
            console.error('Error updating user ingredient:', error);
            // Handle error - show a message to the user
        }
    };

    const handleSave = async () => {
        // Find the selected ingredient object
        const selectedIngredient = allIngredients.find(
            (item) => item.ingredients_name === ingredient
        );

        if (!selectedIngredient) {
            alert('เลือกวัตถุดิบจากลิสต์');
            // Show an error message to the user
            return;
        }

        // Check if the ingredient already exists in filteredSearchResults
        const ingredientExists = filteredSearchResults.some(
            (item) => item.ing_alias_id  === selectedIngredient.ing_alias_id 
        );

        if (ingredientExists) {
            alert('คุณมีวัตถุดิบประเภทนี้แล้ว');
            return;
        }

        // รวบรวมข้อมูลและส่งไปยัง Backend
        const data = {
            quantity: parseInt(quantityAdd, 10), // Parse quantity as an integer
            ingredients_id: selectedIngredient.ingredients_id, // Store the ingredient ID
            acc_id: user.userId,
        };
        console.log('Data to be sent:', data);

        try {
            const response = await axios.post('http://localhost:5000/api/add_user_ingredient', data);
            if (response.status === 201) {
                console.log('User ingredient added successfully:', response.data);
                // Optionally, update the local state to reflect the new ingredient
                // and close the modal
                setAddModalOpen(false);
                setIngredient('');
                setQuantityAdd('');
                setSelectedUnit('');
                await fetchData(); // Reload the data after successful addition
            } else {
                console.error('Failed to add user ingredient:', response);
                setAddModalOpen(false);
                setIngredient('');
                setQuantityAdd('');
                setSelectedUnit('');
            }
        } catch (error) {
            console.error('Error adding user ingredient:', error);
            setAddModalOpen(false);
            setIngredient('');
            setQuantityAdd('');
            setSelectedUnit('');
        }
    };

    const handleDelete = async (ingredient_id) => {
        if (!window.confirm("คุณต้องการลบวัตถุดิบนี้ใช่หรือไม่?")) {
            return;
        }
        console.log('ingredient_id:', ingredient_id);
        try {
            const data = {
                acc_id: user.userId,
                ingredients_id: ingredient_id,
            };
            console.log('Data to be sent:', data);

            const response = await axios.delete('http://localhost:5000/api/delete_user_ingredient', { data });

            if (response.status === 200) {
                console.log('User ingredient deleted successfully:', response.data);
                await fetchData(); // Reload the data after successful deletion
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
        setIngredient('');
        setQuantityAdd('');
        setSelectedUnit('');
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
                            <th>จำนวน</th>
                            <th>หน่วยวัด</th>
                            <th>แก้ไขจำนวน</th>
                            <th>ลบ</th>
                        </tr>
                    </thead>
                    <tbody>
                    {filteredSearchResults.map((ingredient) => (
                      <tr key={ingredient.ingredients_id}>
                          <td>{ingredient.ingredients_name}</td>
                          <td className="text-center">{ingredient.quantity}</td>
                          <td>{ingredient.unit}</td>
                          <td className="text-center">
                              <input
                                  type="number"
                                  className="quantity-input"
                                  value={ingredient.quantity}
                                  onChange={(e) => handleQuantityChange(ingredient.ingredients_id, e.target.value)}
                                  onBlur={() => console.log('บันทึกค่าที่แก้ไข')}
                                  onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                                  min="0"
                              />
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

                {addModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h2 className="modal-title">เพิ่มวัตถุดิบ</h2>
                            <div className="modal-form">
                                <label className="modal-label">ชื่อวัตถุดิบ</label>
                                <input
                                    type="text"
                                    placeholder="ชื่อวัตถุดิบ(เลือกจากลิสต์)..."
                                    list="all_ingredient"
                                    value={ingredient}
                                    onChange={handleIngredientChange}
                                    className="modal-input"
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
                                <label className="modal-label">จำนวน</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    placeholder="จำนวน"
                                    min="0"
                                    value={quantityAdd}
                                    onChange={handleQuantityChangeAdd}
                                    className="modal-input"
                                />
                                <label className="modal-label">หน่วยวัด</label>
                                <input
                                    type="text"
                                    name="unit"
                                    placeholder="หน่วยวัด"
                                    value={selectedUnit}
                                    readOnly
                                    className="modal-input"
                                />
                            </div>
                            <div className="modal-buttons">
                                <button className="modal-save-button" onClick={handleSave}>บันทึก</button>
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

export default IngredientPage;