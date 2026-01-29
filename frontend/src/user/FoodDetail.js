import React, { useEffect, useState } from 'react';
import { useParams, Link , useNavigate} from 'react-router-dom';
import axios from 'axios';
import useAuth from '../hooks/useAuth';
import '../css/FoodDetail.css';

function FoodDetail() {
  const { id } = useParams(); // ดึงค่า id จาก URL
  const { user } = useAuth();
  const navigate = useNavigate();
  const [detailFood, setDetailFood] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [approvalDetails, setApprovalDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFoodDetail = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/detail_recipes', {
          params: { id }
        });
        setDetailFood(response.data[0]); // Assuming the response is an array with one object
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

    fetchFoodDetail();
    fetchIngredients();
    fetchApprovalDetails();
  }, [id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!detailFood) {
    return <div>No food detail found</div>;
  }

  // Destructure food details
  const { recipe_id, name, image_name, description, is_global, created_at, owned, username } = detailFood;
  const imagePath = `/images/${image_name}`; // Assuming images are stored in the public/images directory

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
              {renderApprovalHistory()}
              <button onClick={() => handleApprovalRequest('ยกเลิกการขออนุมัติ')} className='food-detail-approva-delete'>ยกเลิกการขออนุมัติ</button>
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
              <button onClick={() => handleApprovalRequest('ยกเลิกการเผยแพร่')} className='food-detail-approva-delete'>ยกเลิกการเผยแพร่</button>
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
              <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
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
              <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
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
              <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
              <hr className='line'/>
            </div>
          );
        case 'ยกเลิกการขออนุมัติ':
           return (
            <div>
              <hr className='line'/>
              <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
              <p>สถานะเผยแพร่: ยกเลิกการขออนุมัติ</p>
              <hr className='Dottedline'/>
              {renderApprovalHistory()}
              <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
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
              {renderApprovalHistory()}
              <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
              <hr className='line'/>
            </div>
          );
        default:
          return null;
      }
    } else if (owned === user.userId) {
      return (
        <div>
          <hr />
          <p>สถานะเผยแพร่เมนูอาหาร: ส่วนตัว</p>
          <p>สถานะเผยแพร่: ไม่เผยแพร่</p>
          <hr className='Dottedline'/>
          {renderApprovalHistory()}
          <button onClick={() => handleApprovalRequest('รออนุมัติ')} className='food-detail-approva-save'>ขออนุมัติ</button>
          <hr />
        </div>
      );
    }
    return null;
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

  const handleApprovalRequest = async (newStatus) => {
    if (!window.confirm("คุณต้องการแก้ไขสถานะเมนูนี้ใช่หรือไม่?")) {
      return;
    }

    const approvalData = {
      status: newStatus,
      detail: '',
      recipe_id: recipe_id,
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

  return (
    <div className="food-detail">
      <h1>{name} by {username}</h1>
      <img src={imagePath} alt={name} className="styled-image"/>
      <h2>รายละเอียด</h2>
      <p>{description}</p>
      <h2>ส่วนผสม</h2>
      <ul>
        {ingredients.map((ingredient, index) => (
          <li key={index}>
            {ingredient.ingredient_name} {ingredient.quantity} {ingredient.unit}
          </li>
        ))}
      </ul>
      {renderStatusAndButtons()}
        {!is_global && (
          <div className="food-detail-button">
            <Link to={`/food/${recipe_id}/edit`}>
              <button className="food-detail-button-save">แก้ไข</button>
            </Link>
            <button onClick={handleDelete} className='food-detail-buttons-delete'>ลบ</button>
          </div>
        )}
        {is_global === 1 && owned === user.userId && (
          <div className="food-detail-button">
            <Link to={`/food/${recipe_id}/edit`}>
              <button className="food-detail-button-save">แก้ไข</button>
            </Link>
            <button onClick={handleDelete} className='food-detail-buttons-delete'>ลบ</button>
          </div>
        )}
    </div>
  );
}

export default FoodDetail;