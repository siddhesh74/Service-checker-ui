import React, { useState } from 'react';
import api from '../config/api';
import './ServiceCheck.css';

const ServiceCheck = () => {
  const [formData, setFormData] = useState({
    serviceType: '',
    value: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const serviceTypes = [
    { value: 'pincode', label: 'Pincode Lookup' },
    { value: 'ifsc', label: 'IFSC Code Lookup' },
    { value: 'gstin', label: 'GSTIN Validation' },
    { value: 'air-quality', label: 'Air Quality Check' },
    { value: 'holidays', label: 'Public Holidays' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setResult(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      let requestData = {};
      
      // Try direct API calls for all services since they work in Postman
      let directApiSuccess = false;
      
      try {
        switch (formData.serviceType) {
          case 'pincode':
            console.log('Making direct pincode API call');
            const pincodeResponse = await api.get(`/pincode/${encodeURIComponent(formData.value)}`);
            console.log('Direct pincode response:', pincodeResponse);
            setResult(pincodeResponse.data);
            directApiSuccess = true;
            break;
            
          case 'ifsc':
            console.log('Making direct IFSC API call');
            const ifscResponse = await api.get(`/ifsc/${encodeURIComponent(formData.value)}`);
            console.log('Direct IFSC response:', ifscResponse);
            setResult(ifscResponse.data);
            directApiSuccess = true;
            break;
            
          case 'gstin':
            console.log('Making direct GSTIN API call');
            const gstinResponse = await api.get(`/gstin/${encodeURIComponent(formData.value)}`);
            console.log('Direct GSTIN response:', gstinResponse);
            setResult(gstinResponse.data);
            directApiSuccess = true;
            break;
            
          case 'air-quality':
            console.log('Making direct air-quality API call');
            const airQualityResponse = await api.get(`/air-quality?city=${encodeURIComponent(formData.value)}&country=IN&limit=5`);
            console.log('Direct air-quality response:', airQualityResponse);
            setResult(airQualityResponse.data);
            directApiSuccess = true;
            break;
            
          case 'holidays':
            console.log('Making direct holidays API call');
            const holidaysResponse = await api.get(`/holidays/${encodeURIComponent(formData.value)}`);
            console.log('Direct holidays response:', holidaysResponse);
            setResult(holidaysResponse.data);
            directApiSuccess = true;
            break;
        }
        
        if (directApiSuccess) {
          return; // Exit early if direct API call succeeded
        }
      } catch (directError) {
        console.log('Direct API failed, trying services/check endpoint');
        console.error('Direct API error:', directError);
      }

      // Fallback to services/check endpoint if direct API fails
      switch (formData.serviceType) {
        case 'pincode':
          requestData = {
            serviceType: formData.serviceType,
            pincode: formData.value
          };
          break;
        case 'ifsc':
          requestData = {
            serviceType: formData.serviceType,
            ifsc: formData.value
          };
          break;
        case 'gstin':
          requestData = {
            serviceType: formData.serviceType,
            gstin: formData.value
          };
          break;
        case 'air-quality':
          requestData = {
            serviceType: formData.serviceType,
            city: formData.value
          };
          break;
        case 'holidays':
          requestData = {
            serviceType: formData.serviceType,
            year: formData.value
          };
          break;
        default:
          requestData = {
            serviceType: formData.serviceType,
            value: formData.value
          };
      }
      
      console.log('Sending request data:', requestData);
      console.log('Full API URL:', api.defaults.baseURL + '/services/check');
      console.log('Headers:', api.defaults.headers);
      
      const response = await api.post('/services/check', requestData);
      console.log('Full Response:', response);
      console.log('Response Data:', response.data);
      console.log('Response Status:', response.status);
      setResult(response.data);
    } catch (error) {
      console.error('Service check error:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error headers:', error.response?.headers);
      
      let errorMessage = 'Service check failed';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else {
          errorMessage = JSON.stringify(error.response.data);
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getPlaceholder = () => {
    switch (formData.serviceType) {
      case 'pincode':
        return 'Enter pincode (e.g., 110001)';
      case 'ifsc':
        return 'Enter IFSC code (e.g., SBIN0000123)';
      case 'gstin':
        return 'Enter GSTIN (e.g., 29ABCDE1234F1Z5)';
      case 'air-quality':
        return 'Enter city name (e.g., Delhi)';
      case 'holidays':
        return 'Enter year (e.g., 2024)';
      default:
        return 'Enter value';
    }
  };

  return (
    <div className="service-check">
      <div className="service-check-header">
        <h2>Manual Service Check</h2>
        <p>Check various third-party services manually</p>
      </div>

      <form onSubmit={handleSubmit} className="service-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              name="serviceType"
              value={formData.serviceType}
              onChange={handleChange}
              required
            >
              <option value="">Select Service Type</option>
              {serviceTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="value">Value</label>
            <input
              type="text"
              id="value"
              name="value"
              value={formData.value}
              onChange={handleChange}
              placeholder={getPlaceholder()}
              required
            />
          </div>
        </div>

        <button type="submit" disabled={loading || !formData.serviceType} className="check-btn">
          {loading ? 'Checking...' : 'Check Service'}
        </button>
      </form>

      {error && (
        <div className="result-card error">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="result-card success">
          <h3>Service Check Result</h3>
          <div className="result-content">
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceCheck;
