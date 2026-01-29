import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useAuth from '../hooks/useAuth';
import '../css/AddMenuPage.css';

function AddMenuPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quantityAdd, setQuantityAdd] = useState(''); 
  const [selectedUnit, setSelectedUnit] = useState('');
  const [name, setName] = useState('');
  const [imageName, setImageName] = useState('');
  const [description, setDescription] = useState('');
  const [isGlobal, setIsGlobal] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const [owned, setOwned] = useState('');
  const [ingredients, setIngredients] = useState([{ ingredient_name: '', quantity: '', unit: '' }]);
  const [approvalDetails, setApprovalDetails] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allIngredients, setAllIngredients] = useState([]);
  const [allIngredientsLoading, setAllIngredientsLoading] = useState(true);
  const [allIngredientsError, setAllIngredientsError] = useState(null);
  console.log('isGlobal1', isGlobal)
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

  const maxLength = 800;

  const addIngredient = () => {
    setIngredients([...ingredients, { ingredient_name: '', quantity: '', unit: '' }]);
  };

  const handleImageChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setImage(event.target.files[0]);
      setImageName(URL.createObjectURL(event.target.files[0]));
    }
  };
  
  const handleCheckboxChange = () => {
    console.log('isGlobal2',isGlobal);
    setIsGlobal(!isGlobal);
    console.log('isGlobal3',isGlobal);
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

  const handleSave = async () => {
    if (!window.confirm("คุณต้องการเพิ่มเมนูนี้ใช่หรือไม่?")) {
      return;
    }
  
    if (!name || !description || !image || !ingredients.length) {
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
  
    const ingredientNames = ingredients.map(ingredient => ingredient.ingredient_name);
    const duplicateIngredients = ingredientNames.filter((name, index) => ingredientNames.indexOf(name) !== index);
  
    if (duplicateIngredients.length > 0) {
      alert('มีส่วนผสมซ้ำกัน');
      return;
    }
  
    const formattedIngredients = ingredients.map(ingredient => ({
      ingredient_id: allIngredients.find(item => item.ingredients_name === ingredient.ingredient_name)?.ingredients_id,
      quantity: ingredient.quantity
    }));
  
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('is_global', 0); 
    formData.append('owned', user.userId);
    formData.append('image', image);
    formData.append('ingredients', JSON.stringify(formattedIngredients));
    formData.append('approval', isGlobal ? 1 : 0);
    formData.append('status', 'รออนุมัติ');
    formData.append('detail', '');
  
    try {
      const response = await axios.post('http://localhost:5000/api/add_recipe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } catch (error) {
      console.error('Error adding recipe:', error);
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        alert(`เกิดข้อผิดพลาด: ${error.response.data.message || error.message}`);
      } else if (error.request) {
        // The request was made but no response was received
        alert('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
      } else {
        // Something happened in setting up the request that triggered an Error
        alert(`เกิดข้อผิดพลาด: ${error.message}`);
      }
    } finally {
      alert('เพิ่มสูตรอาหารสำเร็จและรอการอนุมัติ');
      navigate('/search');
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
      <div className="image-upload">
        <label htmlFor="file-upload" className="custom-file-upload">
          Choose File
        </label>
        <input id="file-upload" type="file" onChange={handleImageChange} />
        {imageName && <img src={imageName} alt="Uploaded food" className="food-image" />}
      </div>
      <h2>รายละเอียด</h2>
      <textarea
        name="description"
        value={description}
        maxLength={maxLength}
        onChange={(e) => setDescription(e.target.value)}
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
            {index !== 0 && (
              <span className="remove-ingredient" onClick={() => handleRemoveIngredient(index)}>
                &times;
              </span>
            )}
          </li>
        ))}
      </ul>
      <dir>
        <button type="button" onClick={addIngredient} className="add-button">
          เพิ่มวัตถุดิบ
        </button>
      </dir>
      <div>
        <label>
          <input
            type="checkbox"
            checked={isGlobal}
            onChange={handleCheckboxChange}
          />
          เผยแพร่
        </label>
      </div>
      <div className='food-detail-savr'>
        <button onClick={handleSave}>บันทึก</button>
      </div>
    </div>
  );
}

export default AddMenuPage;