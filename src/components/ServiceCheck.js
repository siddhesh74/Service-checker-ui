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

  const formatPincodeResponse = (data) => {
    console.log('Pincode response data:', data);
    
    // Handle the specific structure: data.data.PostOffice[0]
    let info = null;
    if (data?.data?.PostOffice && Array.isArray(data.data.PostOffice)) {
      info = data.data.PostOffice[0];
    } else if (data?.data) {
      info = Array.isArray(data.data) ? data.data[0] : data.data;
    } else if (Array.isArray(data)) {
      info = data[0];
    } else {
      info = data;
    }
    
    if (!info) return null;
    
    return (
      <div className="formatted-response">
        <h4>📍 Pincode Information</h4>
        <div className="info-grid">
          <div className="info-item">
            <strong>Post Office:</strong> {info.Name || info.officeName || info.OfficeName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Branch Type:</strong> {info.BranchType || info.branchType || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Delivery Status:</strong> {info.DeliveryStatus || info.deliveryStatus || 'N/A'}
          </div>
          <div className="info-item">
            <strong>District:</strong> {info.District || info.district || 'N/A'}
          </div>
          <div className="info-item">
            <strong>State:</strong> {info.State || info.state || info.stateName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Division:</strong> {info.Division || info.division || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Region:</strong> {info.Region || info.region || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Circle:</strong> {info.Circle || info.circle || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Taluk:</strong> {info.Taluk || info.taluk || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Country:</strong> {info.Country || info.country || 'N/A'}
          </div>
        </div>
      </div>
    );
  };

  const formatIfscResponse = (data) => {
    console.log('IFSC response data:', data);
    
    // Handle different response structures
    let info = null;
    if (data?.data) {
      info = Array.isArray(data.data) ? data.data[0] : data.data;
    } else if (data?.result) {
      info = Array.isArray(data.result) ? data.result[0] : data.result;
    } else if (Array.isArray(data)) {
      info = data[0];
    } else {
      info = data;
    }
    
    if (!info) return null;
    
    return (
      <div className="formatted-response">
        <h4>🏦 Bank Information</h4>
        <div className="info-grid">
          <div className="info-item">
            <strong>IFSC Code:</strong> {info.ifsc || info.IFSC || info.ifscCode || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Bank Name:</strong> {info.bank || info.BANK || info.bankName || info.name || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Branch:</strong> {info.branch || info.BRANCH || info.branchName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Address:</strong> {info.address || info.ADDRESS || info.branchAddress || 'N/A'}
          </div>
          <div className="info-item">
            <strong>City:</strong> {info.city || info.CITY || info.centre || info.CENTRE || 'N/A'}
          </div>
          <div className="info-item">
            <strong>State:</strong> {info.state || info.STATE || info.stateName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Contact:</strong> {info.contact || info.CONTACT || info.phone || info.telephone || 'N/A'}
          </div>
        </div>
      </div>
    );
  };

  const formatGstinResponse = (data) => {
    console.log('GSTIN response data:', data);
    
    // Handle the specific structure: data.data.data
    let info = null;
    if (data?.data?.data) {
      info = data.data.data;
    } else if (data?.data) {
      info = Array.isArray(data.data) ? data.data[0] : data.data;
    } else if (Array.isArray(data)) {
      info = data[0];
    } else {
      info = data;
    }
    
    if (!info) return null;
    
    return (
      <div className="formatted-response">
        <h4>📋 GSTIN Information</h4>
        <div className="info-grid">
          <div className="info-item">
            <strong>GSTIN:</strong> {info.gstin || info.GSTIN || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Legal Name:</strong> {info.lgnm || info.legalName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Trade Name:</strong> {info.tradeNam || info.tradeName || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Registration Date:</strong> {info.rgdt || info.registrationDate || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Constitution:</strong> {info.ctb || info.constitution || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Status:</strong> 
            <span className={`status-badge ${info.sts === 'Active' ? 'active' : 'inactive'}`}>
              {info.sts || info.status || 'N/A'}
            </span>
          </div>
          <div className="info-item">
            <strong>State Jurisdiction:</strong> {info.stj || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Central Jurisdiction:</strong> {info.ctj || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Address:</strong> {info.pradr?.adr || info.pradr?.addr?.st || 'N/A'}
          </div>
          <div className="info-item">
            <strong>City:</strong> {info.pradr?.addr?.dst || info.pradr?.addr?.city || 'N/A'}
          </div>
          <div className="info-item">
            <strong>State:</strong> {info.pradr?.addr?.stcd || 'N/A'}
          </div>
          <div className="info-item">
            <strong>Pincode:</strong> {info.pradr?.addr?.pncd || 'N/A'}
          </div>
        </div>
      </div>
    );
  };

  const formatAirQualityResponse = (data) => {
    console.log('Air Quality response data:', data);
    
    // Handle the specific structure: data.data.results
    let locations = null;
    if (data?.data?.results && Array.isArray(data.data.results)) {
      locations = data.data.results;
    } else if (data?.data && Array.isArray(data.data)) {
      locations = data.data;
    } else if (data?.results && Array.isArray(data.results)) {
      locations = data.results;
    } else if (Array.isArray(data)) {
      locations = data;
    } else {
      return null;
    }
    
    if (!locations || locations.length === 0) return null;
    
    return (
      <div className="formatted-response">
        <h4>🌬️ Air Quality Information</h4>
        {locations.map((location, index) => {
          // Extract PM2.5 and PM10 values from sensors array
          const pm25Sensor = location.sensors?.find(s => s.parameter?.name === 'pm25');
          const pm10Sensor = location.sensors?.find(s => s.parameter?.name === 'pm10');
          
          return (
            <div key={index} className="air-quality-location">
              <h5>{location.name || 'Unknown Location'}, {location.country?.name || 'Unknown Country'}</h5>
              <div className="info-grid">
                <div className="info-item">
                  <strong>Location ID:</strong> {location.id || 'N/A'}
                </div>
                <div className="info-item">
                  <strong>Timezone:</strong> {location.timezone || 'N/A'}
                </div>
                <div className="info-item">
                  <strong>Is Mobile:</strong> {location.isMobile ? 'Yes' : 'No'}
                </div>
                <div className="info-item">
                  <strong>Is Monitor:</strong> {location.isMonitor ? 'Yes' : 'No'}
                </div>
                <div className="info-item">
                  <strong>Coordinates:</strong> {
                    location.coordinates ? 
                    `${location.coordinates.latitude}, ${location.coordinates.longitude}` : 
                    'N/A'
                  }
                </div>
                <div className="info-item">
                  <strong>Owner:</strong> {location.owner?.name || 'N/A'}
                </div>
                <div className="info-item">
                  <strong>Provider:</strong> {location.provider?.name || 'N/A'}
                </div>
                {pm25Sensor && (
                  <div className="info-item">
                    <strong>PM2.5 Sensor:</strong> {pm25Sensor.name || 'Available'}
                  </div>
                )}
                {pm10Sensor && (
                  <div className="info-item">
                    <strong>PM10 Sensor:</strong> {pm10Sensor.name || 'Available'}
                  </div>
                )}
                <div className="info-item">
                  <strong>Instruments:</strong> {
                    location.instruments?.map(i => i.name).join(', ') || 'N/A'
                  }
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const formatHolidaysResponse = (data) => {
    console.log('Holidays response data:', data);
    
    // Handle the specific structure: data.data (which can be empty array)
    let holidays = null;
    if (data?.data && Array.isArray(data.data)) {
      holidays = data.data;
    } else if (data?.result && Array.isArray(data.result)) {
      holidays = data.result;
    } else if (data?.holidays && Array.isArray(data.holidays)) {
      holidays = data.holidays;
    } else if (Array.isArray(data)) {
      holidays = data;
    } else {
      return null;
    }
    
    // Handle empty holidays array with a message
    if (!holidays || holidays.length === 0) {
      return (
        <div className="formatted-response">
          <h4>🎉 Public Holidays</h4>
          <div className="no-holidays-message">
            <p>No public holidays found for the specified year and country.</p>
            {data?.message && <p><em>{data.message}</em></p>}
          </div>
        </div>
      );
    }
    
    return (
      <div className="formatted-response">
        <h4>🎉 Public Holidays</h4>
        <div className="holidays-list">
          {holidays.map((holiday, index) => (
            <div key={index} className="holiday-item">
              <div className="holiday-date">
                <strong>{
                  holiday.date ? new Date(holiday.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : holiday.observed || holiday.start || 'Date not available'
                }</strong>
              </div>
              <div className="holiday-name">{holiday.name || holiday.localName || holiday.title || holiday.summary || 'Holiday name not available'}</div>
              {(holiday.types || holiday.type) && (
                <div className="holiday-types">
                  {(holiday.types || [holiday.type]).map((type, i) => (
                    <span key={i} className="holiday-type-badge">{type}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const getAQILevel = (aqi) => {
    if (!aqi) return 'unknown';
    if (aqi <= 50) return 'good';
    if (aqi <= 100) return 'moderate';
    if (aqi <= 150) return 'unhealthy-sensitive';
    if (aqi <= 200) return 'unhealthy';
    if (aqi <= 300) return 'very-unhealthy';
    return 'hazardous';
  };

  const renderFormattedResponse = () => {
    if (!result) return null;

    switch (formData.serviceType) {
      case 'pincode':
        return formatPincodeResponse(result);
      case 'ifsc':
        return formatIfscResponse(result);
      case 'gstin':
        return formatGstinResponse(result);
      case 'air-quality':
        return formatAirQualityResponse(result);
      case 'holidays':
        return formatHolidaysResponse(result);
      default:
        return (
          <div className="formatted-response">
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        );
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
            {renderFormattedResponse()}
          </div>
          <details className="raw-json-toggle">
            <summary>View Raw JSON Response</summary>
            <pre className="raw-json">{JSON.stringify(result, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
};

export default ServiceCheck;
