import React from 'react';
import '../css/FoodDetailModal.css';


function FoodDetailModal({ detailFood, ingredients, renderStatusAndButtons, user, handleDelete, closeFoodDetailModal }) {
  if (!detailFood) {
    return null; // Or a loading state
  }

  const { recipe_id, name, image_name, description, is_global, owned, username } = detailFood;
  const imagePath = `/images/${image_name}`;

  return (
    <dir className="modal-overlay">
      <div className="modal-content">
        <h1>{name} by {username}</h1>
        <img src={imagePath} alt={image_name} className="styled-image" />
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
        <button onClick={closeFoodDetailModal} className="close-button">ปิด</button>
      </div>
    </dir>
  );
}

export default FoodDetailModal;