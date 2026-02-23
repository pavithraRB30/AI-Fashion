import React, { useState, useEffect } from 'react';

const ApiPage = () => {
  // Sample API data for person measurement details
  const apiData = [
    {
      method: 'GET',
      endpoint: '/person/measurements',
      description: 'Fetch all person measurement details',
      response: {
        status: 200,
        data: [
          { id: 1, name: 'John Doe', height: '175 cm', weight: '70 kg', chest: '95 cm' },
          { id: 2, name: 'Jane Smith', height: '160 cm', weight: '55 kg', chest: '85 cm' },
        ],
      },
    },
    {
      method: 'POST',
      endpoint: '/person/measurements',
      description: 'Create a new person measurement entry',
      response: {
        status: 201,
        data: { id: 3, name: 'Alice Johnson', height: '168 cm', weight: '60 kg', chest: '90 cm' },
      },
    },
    {
      method: 'GET',
      endpoint: '/person/measurement/1',
      description: 'Fetch a specific person measurement by ID',
      response: {
        status: 200,
        data: {
          id: 1,
          name: 'John Doe',
          height: '175 cm',
          weight: '70 kg',
          chest: '95 cm',
          waist: '80 cm',
          hips: '95 cm',
        },
      },
    },
    {
      method: 'PUT',
      endpoint: '/person/measurement/1',
      description: 'Update measurement details for a specific person by ID',
      response: {
        status: 200,
        data: {
          id: 1,
          name: 'John Doe',
          height: '176 cm',
          weight: '71 kg',
          chest: '96 cm',
          waist: '81 cm',
          hips: '96 cm',
        },
      },
    },
  ];

  return (
    <div style={styles.apiPage}>
      <h1 style={styles.header}>Person Measurement API</h1>
      <div style={styles.apiContainer}>
        {apiData.map((api, index) => (
          <div key={index} style={styles.apiMethod}>
            <h2 style={styles.methodHeader}>{api.method} {api.endpoint}</h2>
            <p><strong>Description:</strong> {api.description}</p>
            <div style={styles.response}>
              <h3>Sample Response:</h3>
              <pre style={styles.pre}>{JSON.stringify(api.response, null, 2)}</pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  apiPage: {
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f8f9fa',
    padding: '20px',
    color: '#343a40',
  },
  header: {
    textAlign: 'center',
    color: '#007bff',
    fontSize: '2.5rem',
    marginBottom: '30px',
  },
  apiContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  apiMethod: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
  methodHeader: {
    fontSize: '1.8rem',
    color: '#28a745',
  },
  response: {
    marginTop: '20px',
    padding: '15px',
    backgroundColor: '#f1f1f1',
    borderRadius: '8px',
  },
  pre: {
    backgroundColor: '#272727',
    color: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    fontSize: '1rem',
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
  },
};

export default ApiPage;
