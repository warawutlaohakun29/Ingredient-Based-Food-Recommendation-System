import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useAuth from '../hooks/useAuth';
import '../css/EditFood.css';

function EditFood() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [imageName, setImageName] = useState('');
  const [description, setDescription] = useState('');
  const [isGlobal, setIsGlobal] = useState(false);
  const [newIsGlobal, setNewIsGlobal] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');
  const [owned, setOwned] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [approvalDetails, setApprovalDetails] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allIngredients, setAllIngredients] = useState([]);
  const [allIngredientsLoading, setAllIngredientsLoading] = useState(true);
  const [allIngredientsError, setAllIngredientsError] = useState(null);

  useEffect(() => {
    const fetchFoodDetail = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/detail_recipes', {
          params: { id }
        });
        const foodDetail = response.data[0];
        setName(foodDetail.name);
        setImageName(foodDetail.image_name);
        setDescription(foodDetail.description);
        setIsGlobal(foodDetail.is_global);
        setNewIsGlobal(foodDetail.is_global);
        setUpdatedAt(foodDetail.created_at);
        setOwned(foodDetail.owned);
      } catch (err) {
        console.error('Error fetching food detail:', err);
        setError('Error fetching food detail');
      } finally {
        setLoading(false);
      }
    };

    const fetchIngredients = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/detail_recipes_ingredient', {
          params: { id }
        });
        setIngredients(response.data);
      } catch (err) {
        console.error('Error fetching ingredients:', err);
        setError('Error fetching ingredients');
      }
    };

    const fetchApprovalDetails = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/detail_recipes_approval', {
          params: { id }
        });
        setApprovalDetails(response.data);
      } catch (err) {
        console.error('Error fetching approval details:', err);
        setError('Error fetching approval details');
      }
    };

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

    fetchFoodDetail();
    fetchIngredients();
    fetchApprovalDetails();
    fetchAllIngredients();
  }, [id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!name) {
    return <div>No food detail found</div>;
  }

  const maxLength = 800;
  const imagePath = `/images/${imageName}`;

  const addIngredient = () => {
    setIngredients([...ingredients, { ingredient_name: '', quantity: '', unit: '' }]);
  };

  const handleCheckboxChange = () => {
    const nIsGlobal = !newIsGlobal;
    setNewIsGlobal(nIsGlobal);
  };

  const handleImageChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setImage(event.target.files[0]);
    }
  };

  const handleIngredientChange = (index, value) => {
    const selectedIngredient = allIngredients.find(
      (item) => item.ingredients_name === value
    );

    const newIngredients = [...ingredients];
    newIngredients[index].ingredient_name = value;
    if (selectedIngredient) {
      newIngredients[index].unit = selectedIngredient.unit;
    } else {
      newIngredients[index].unit = '';
    }
    setIngredients(newIngredients);
  };

  const handleQuantityChange = (index, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index].quantity = value;
    setIngredients(newIngredients);
  };

  const handleRemoveIngredient = (index) => {
    const newIngredients = [...ingredients];
    newIngredients.splice(index, 1);
    setIngredients(newIngredients);
  };

  const renderApprovalHistory = () => (
    <ul>
      {approvalDetails.map((approval, index) => (
        <li key={index}>
          {new Date(approval.created_at).toLocaleString()} : {approval.status} <br />
          หมายเหตุ : {approval.detail}
        </li>
      ))}
    </ul>
  );

  const renderStatusAndButtons = () => {
    if (approvalDetails.length > 0) {
      const latestApproval = approvalDetails[0]; // Assuming the latest approval is the first item

      switch (latestApproval.status) {
        case 'รออนุมัติ':
          return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
              <p>สถานะเผยแพร่: รอการอนุมัติ</p>
              <hr className='Dottedline'/>
              <p>ประวัติการเผยแพร่</p>
              {renderApprovalHistory()}
              <hr className='line'/>
            </div>
          );
        case 'อนุมัติ':
          return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: สาธารณะ</p>
              <p>สถานะเผยแพร่: อนุมัติ</p>
              <hr className='Dottedline'/>
              <p>ประวัติการเผยแพร่</p>
              {renderApprovalHistory()}
              <hr className='line'/>
            </div>
          );
        case 'ไม่อนุมัติ':
          return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
              <p>สถานะเผยแพร่: ไม่อนุมัติ</p>
              <hr className='Dottedline'/>
              <p>ประวัติการเผยแพร่</p>
              {renderApprovalHistory()}
              <hr className='line'/>
            </div>
          );
        case 'ยกเลิกการเผยแพร่':
          return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
              <p>สถานะเผยแพร่: ยกเลิกการเผยแพร่</p>
              <hr className='Dottedline'/>
              <p>ประวัติการเผยแพร่</p> 
              {renderApprovalHistory()}
              <hr className='line'/>
            </div>
          );
        case 'ถอนอนุมัติ':
          return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
              <p>สถานะเผยแพร่: ถอนอนุมัติ</p>
              <hr className='Dottedline'/>
              <p>ประวัติการเผยแพร่</p>
              {renderApprovalHistory()}
              <hr className='line'/>
            </div>
          );
        default:
          return null;
      }
    } else if (owned === user.userId) {
      return (
        <div>
          <hr className='line'/>
          <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
          <p>สถานะเผยแพร่: ไม่เผยแพร่</p>
          <hr className='Dottedline'/>
          {renderApprovalHistory()}
          <hr className='line'/>
        </div>
      );
    }
    return null;
  };

  const handleApprovalRequest = async (newStatus) => {
    const approvalData = {
      status: newStatus,
      detail: '',
      recipe_id: id,
      acc_id: user.userId
    };

    try {
      const approvalResponse = await axios.post('http://localhost:5000/api/add_recipe_approval', approvalData);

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

  const handleDelete = async () => {
    if (!window.confirm("คุณต้องการลบเมนูนี้ใช่หรือไม่?")) {
      return;
    }
    try {
      const response = await axios.delete('http://localhost:5000/api/delete_recipe', {
        data: { recipe_id: id }
      });
      if (response.status === 200) {
        console.log('Recipe deleted successfully');
        navigate('/search'); // Redirect to the search page after successful deletion
      } else {
        console.error('Failed to delete recipe:', response);
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  const handleSave = async () => {
    if (!window.confirm("คุณต้องการแก้ไขเมนูนี้ใช่หรือไม่?")) {
      return;
    }
    if (!name || !description) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const nameRegex = /^[a-zA-Z0-9\u0E00-\u0E7F\s]+$/; // Allows alphanumeric, Thai characters, and spaces
    if (!nameRegex.test(name)) {
      alert('ชื่อเมนูอาหารต้องไม่มีอักขระพิเศษ');
      return;
    }

    if (name.length > 100) {
      alert('ชื่อเมนูอาหารต้องมีความยาวไม่เกิน 100 ตัวอักษร');
      return;
    }
  
    for (let i = 0; i < ingredients.length; i++) {
      if (!ingredients[i].ingredient_name || !ingredients[i].quantity || !ingredients[i].unit) {
        alert('กรุณากรอกข้อมูลส่วนผสมให้ครบถ้วน(เลือกวัตถุดิบจากลิสต์)');
        return;
      }
    }

    const formattedIngredients = ingredients.map(ingredient => ({
      ingredient_id: allIngredients.find(item => item.ingredients_name === ingredient.ingredient_name)?.ingredients_id,
      quantity: ingredient.quantity
    }));

    const formData = new FormData();
    formData.append('recipe_id', id);
    formData.append('name', name);
    formData.append('description', description);
    formData.append('is_global', 0);
    formData.append('owned', user.userId);
    if (image) {
      formData.append('image', image);
    }
    formData.append('ingredients', JSON.stringify(formattedIngredients));
    
    try {
      const response = await axios.put('http://localhost:5000/api/edit_recipe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200) {
        console.log('Recipe updated successfully:', response.data);
        if (newIsGlobal !== isGlobal) {
          if (newIsGlobal && (!approvalDetails.length || approvalDetails[0].status !== 'รออนุมัติ')) {
            handleApprovalRequest('รออนุมัติ');
          } else if (approvalDetails.length > 0 && approvalDetails[0].status === 'อนุมัติ') {
            handleApprovalRequest('ยกเลิกการเผยแพร่');
          }
        } else if ((approvalDetails.length > 0 && approvalDetails[0].status === 'อนุมัติ')){
          handleApprovalRequest('ยกเลิกการเผยแพร่');
        }
        navigate(`/food/${id}`); // Redirect to the food detail page after successful update
      } else {
        console.error('Failed to update recipe:', response);
      }
    } catch (error) {
      console.error('Error updating recipe:', error);
    }
  };

  return (
    <div className="food-detail">
      <h2>ชื่ออาหาร</h2>
      <h2>
        <input
          type="text"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </h2>
      <h2>รูปอาหาร</h2>
      <img src={imagePath} alt={name} className="styled-image" />
      <div className="image-upload">
        <label htmlFor="file-upload" className="custom-file-upload">
          Choose File
        </label>
        <input id="file-upload" type="file" onChange={handleImageChange} />
        {image && <img src={URL.createObjectURL(image)} alt="Uploaded food" className="food-image" />}
      </div>
      <h2>รายละเอียด</h2>
      <textarea
        name="description"
        value={description}
        maxLength={maxLength}
        onChange={(e) => setDescription(e.target.value)}
        className='food-detail-textarea'
      />
      <h2>ส่วนผสม</h2>
      <div className="ingredient-headers">
        <h3 className="ingredient-header">ชื่อวัตถุดิบ</h3>
        <h3 className="ingredient-header">จำนวน</h3>
        <h3 className="ingredient-header">หน่วยวัด</h3>
      </div>
      <ul>
        {ingredients.map((ingredient, index) => (
          <li key={index}>
            <input
              type="text"
              name={`ingredient_${index}`}
              list="all_ingredient"
              value={ingredient.ingredient_name}
              onChange={(e) => handleIngredientChange(index, e.target.value)}
            />
            <datalist id="all_ingredient">
              {allIngredientsLoading ? (
                <option>กำลังโหลดข้อมูล...</option>
              ) : allIngredientsError ? (
                <option>เกิดข้อผิดพลาด: {allIngredientsError.message}</option>
              ) : (
                allIngredients.map((all_ingredient) => (
                  <option key={all_ingredient.ing_alias_id} value={all_ingredient.ingredients_name} />
                ))
              )}
            </datalist>
            <input
              type="number"
              name={`quantity_${index}`}
              value={ingredient.quantity}
              min="0"
              onChange={(e) => handleQuantityChange(index, e.target.value)}
            />
            <input
              type="text"
              name={`unit_${index}`}
              value={ingredient.unit}
              readOnly
            />
            {index !== 0 && index === ingredients.length - 1 && (
              <span className="remove-ingredient" onClick={() => handleRemoveIngredient(index)}>
                &times;
              </span>
            )}
          </li>
        ))}
              <dir>
        <button type="button" onClick={addIngredient} className="add-button">
          เพิ่มวัตถุดิบ
        </button>
      </dir>
      </ul>

      {renderStatusAndButtons()}
      <div>
        <label>
          <input
            type="checkbox"
            checked={newIsGlobal}
            onChange={handleCheckboxChange}
          />
          เผยแพร่
        </label>
      </div>
      <div className='food-detail-buttons'>
        <button onClick={handleSave} className='food-detail-buttons-save'>บันทึก</button>
        <button onClick={handleDelete} className='food-detail-buttons-delete'>ลบ</button>
      </div>
    </div>
  );
}

export default EditFood;