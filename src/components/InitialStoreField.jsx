import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from "axios";
const baseURL = import.meta.env.VITE_API_URL;

const InitialStoreFieldModal = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    bodyType: '',
    chest: '', waist: '', hips: '',
    goals: [],
    style: '',
    photo: null,
    customGoals: '',
    customStyle: ''
  });
  const navigation = useNavigate();

  const customGoalsRef = useRef(null);
  const customStyleRef = useRef(null);
  const buttonRowRef = useRef(null);

  useEffect(() => {
    // Scroll when custom goals input appears
    if (formData.goals.includes('Others') && formData.bodyType === 'Triangle' && customGoalsRef.current) {
      setTimeout(() => {
        customGoalsRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 300);
    }
    
    // Scroll when custom goals continue button appears
    if (formData.goals.includes('Others') && formData.bodyType === 'Triangle' && formData.customGoals.trim() && buttonRowRef.current) {
      setTimeout(() => {
        buttonRowRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 100);
    }
  }, [formData.goals, formData.bodyType, formData.customGoals]);

  useEffect(() => {
    // Scroll when custom style input appears
    if (formData.style === 'Others' && formData.bodyType === 'Triangle' && customStyleRef.current) {
      setTimeout(() => {
        customStyleRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 300);
    }
    
    // Scroll when custom style continue button appears
    if (formData.style === 'Others' && formData.bodyType === 'Triangle' && formData.customStyle.trim() && buttonRowRef.current) {
      setTimeout(() => {
        buttonRowRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 100);
    }
  }, [formData.style, formData.bodyType, formData.customStyle]);

  const steps = [
    {
      id: 'welcome',
      title: "Hello, I'm Cléora — your personal style assistant.",
      subtitle: "Let's get to know each other better so I can tailor everything to you!",
      showContinue: true
    },
    {
      id: 'age',
      title: "First things first — how old are you?",
      options: ['18–24', '25–34', '35–44', '45–64'],
      field: 'age'
    },
    {
      id: 'gender',
      title: "Got it! And how do you identify?",
      options: ['Female', 'Male', 'Prefer not to say'],
      field: 'gender'
    },
    {
      id: 'bodyType',
      title: "Let's talk shape — how would you describe your body type?",
      subtitle: "📌 Not sure? I can help you figure it out later.",
      options: ['Hourglass', 'Triangle', 'Rectangle', 'Inverted Triangle'],
      field: 'bodyType'
    },
    {
      id: 'measurements',
      title: "Now let's get those measurements for perfect fit suggestions.",
    //   subtitle: "You can enter your measurements manually or use our virtual measurement scanner.",
      field: 'measurements'
    },
    {
      id: 'goals',
      title: "Now tell me — what are your styling goals?",
      subtitle: "You can pick more than one.",
      field: 'goals',
      options: [
        'Dress for my body type',
        'Define or refine my personal style',
        'Level up my everyday outfits',
        'Keep up with current trends',
        'Get outfit ideas for specific occasions',
        'Find items that match what I already own',
        'Feel more confident in what I wear',
        'Shop less, but better'
      ]
    },
    {
      id: 'style',
      title: "Awesome, and how would you describe your current personal style?",
      options: ['Casual', 'Chic', 'Bohemian', 'Professional', 'Athleisure', 'Preppy', 'Trendy'],
      field: 'style'
    },
    {
      id: 'photo',
      title: "Almost done! Please upload a photo of yourself",
      subtitle: "This helps me better understand your fit and proportions for more accurate styling.",
      field: 'photo'
    },
    {
      id: 'complete',
      title: "Thanks, love! That's all I need to start curating looks just for you.",
      subtitle: "Let's get styling!"
    }
  ];

  const handleAnswer = (field, value) => {
    if (field === 'goals') {
      // For goals, just update the selection without advancing
      const updatedGoals = formData.goals.includes(value)
        ? formData.goals.filter(g => g !== value)
        : [...formData.goals, value];
      setFormData(prev => ({ ...prev, goals: updatedGoals }));
      
      // Clear custom goals if Others is deselected
      if (value === 'Others' && formData.goals.includes('Others')) {
        setFormData(prev => ({ ...prev, customGoals: '' }));
      }
      return; // Don't auto-advance for multi-select
    }

    // For style, don't auto-advance if Others is selected AND body type is Triangle (wait for custom input)
    if (field === 'style' && value === 'Others' && formData.bodyType === 'Triangle') {
      setFormData(prev => ({ ...prev, [field]: value, customStyle: '' }));
      return; // Don't auto-advance, wait for custom input
    }

    setIsAnimating(true);
    
    if (field) {
      setFormData(prev => ({ ...prev, [field]: value }));
    }

    // Auto-advance to next step after animation
    setTimeout(() => {
      setCurrentStep(prev => prev + 1);
      setIsAnimating(false);
    }, 600);
  };

  const handleContinue = () => {
    handleAnswer(null, null);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(prev => prev - 1);
        setIsAnimating(false);
        
        // Clear custom inputs when going back from style or goals steps
        if (steps[currentStep - 1].id === 'goals') {
          setFormData(prev => ({ ...prev, customGoals: '' }));
        }
        if (steps[currentStep - 1].id === 'style') {
          setFormData(prev => ({ ...prev, customStyle: '' }));
        }
      }, 600);
    }
  };

  const handlePostUserDetails = async () => {

    const user = JSON.parse(localStorage.getItem("userData"));
    const userId = user?.userId;

    const formDataToSend = new FormData();
    formDataToSend.append("userId", userId);
    formDataToSend.append("age", formData.age);
    formDataToSend.append("gender", formData.gender);
    formDataToSend.append("bodyType", formData.bodyType);
    formDataToSend.append("chest", formData.chest ? parseInt(formData.chest, 10) : 0);
    formDataToSend.append("waist", formData.waist ? parseInt(formData.waist, 10) : 0);
    formDataToSend.append("hips", formData.hips ? parseInt(formData.hips, 10) : 0);

    let finalGoals = [...formData.goals];
    if (formData.goals.includes('Others') && formData.customGoals.trim()) {
      // Replace 'Others' with the actual custom text
      finalGoals = finalGoals.filter(g => g !== 'Others');
      finalGoals.push(formData.customGoals.trim());
    }

    let finalStyle = formData.style;
    if (formData.style === 'Others' && formData.customStyle.trim()) {
      finalStyle = formData.customStyle.trim();
    }

    formDataToSend.append("goals", JSON.stringify(finalGoals));
    formDataToSend.append("style", finalStyle);
    formDataToSend.append("image", formData.photo);

    // console.log("finalStyle: ",formData, finalStyle, formData.style);
    try {
      const res = await axios.post(
        `${baseURL}/api/collect-user-details`,
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Response:", res.data);

      if (res.data.status === "Success") {
        // alert(res.data.message);
        // localStorage.setItem("userImage", JSON.stringify(response.data.userDetails[0].image));
        navigation('/');
      } else {
        alert("Failed to save user details");
      }

    } catch (error) {
      console.error("Error saving user details:", error);
      alert("Server error");
    }
  }

  // Helper function to determine if continue button should show
  const shouldShowContinue = (step) => {
    switch (step.id) {
      case 'welcome':
      case 'measurements':
      case 'photo':
      case 'complete':
        return true;
      case 'goals':
        if (formData.goals.length > 0) {
          if (formData.goals.includes('Others') && formData.bodyType === 'Triangle') {
            return formData.customGoals.trim().length > 0;
          }
          return true;
        }
        return false;
      case 'style':
        if (formData.style === 'Others' && formData.bodyType === 'Triangle') {
          return formData.customStyle.trim().length > 0;
        }
        return false;
      default:
        return false;
    }
  };

  // Helper function to get continue button text
  const getContinueButtonText = (step) => {
    switch (step.id) {
      case 'welcome':
        return "Let's Start! ✨";
      case 'goals':
        return `Continue (${formData.goals.length} selected)`;
      case 'photo':
        return formData.photo ? 'Continue' : 'Skip for now';
      case 'complete':
        return "Let's get styling! ✨";
      default:
        return 'Continue';
    }
  };

  const renderStepContent = (step) => {
    switch (step.id) {
      case 'welcome':
        return null; // Button will be rendered in the button row

      case 'age':
      case 'gender':
        return (
          <div className="space-y-4">
            {step.options.map((option) => (
              <button
                key={option}
                onClick={() => handleAnswer(step.field, option)}
                className="w-full p-4 text-left bg-white rounded-2xl border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 font-medium text-gray-800 transform hover:scale-102 shadow-lg hover:shadow-xl"
              >
                {option}
              </button>
            ))}
          </div>
        );

      case 'bodyType':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {step.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(step.field, option)}
                  className="p-4 bg-white rounded-2xl border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 font-medium text-gray-800 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  {option}
                </button>
              ))}
            </div>
            <button
              className="w-full text-blue-600 hover:text-blue-700 font-medium underline py-2"
            >
              Help me figure out my body type
            </button>
          </div>
        );

      case 'measurements':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bust/Chest (cm)</label>
                <input
                  type="number"
                  value={formData.chest}
                  onChange={(e) => setFormData(prev => ({ ...prev, chest: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg"
                  placeholder="Enter measurement"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Waist (cm)</label>
                <input
                  type="number"
                  value={formData.waist}
                  onChange={(e) => setFormData(prev => ({ ...prev, waist: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg"
                  placeholder="Enter measurement"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hips (cm)</label>
                <input
                  type="number"
                  value={formData.hips}
                  onChange={(e) => setFormData(prev => ({ ...prev, hips: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg"
                  placeholder="Enter measurement"
                />
              </div>
            </div>
          </div>
        );

      case 'goals':
        const goalsOptions = [...step.options];
        // Add "Others" option only if body type is Triangle
        if (formData.bodyType === 'Triangle') {
          goalsOptions.push('Others');
        }
        
        return (
          <div className="space-y-4">
            <div className="space-y-3">
              {goalsOptions.map((goal) => (
                <button
                  key={goal}
                  onClick={() => handleAnswer(step.field, goal)}
                  className={`w-full p-4 text-left rounded-2xl border-2 transition-all duration-300 font-medium transform hover:scale-102 shadow-lg ${
                    formData.goals.includes(goal)
                      ? 'border-blue-400 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white hover:border-blue-300 text-gray-800'
                  }`}
                >
                  <span className="mr-3 text-lg">
                    {formData.goals.includes(goal) ? '✓' : '○'}
                  </span>
                  {goal}
                </button>
              ))}
            </div>
            
            {/* Custom Goals Input - appears when "Others" is selected AND body type is Triangle */}
            {formData.goals.includes('Others') && formData.bodyType === 'Triangle' && (
              <div ref={customGoalsRef} className="mt-6 space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Please specify your other styling goals:
                </label>
                <textarea
                  value={formData.customGoals}
                  onChange={(e) => setFormData(prev => ({ ...prev, customGoals: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg resize-none"
                  placeholder="Tell us about your other styling goals..."
                  rows="3"
                />
              </div>
            )}
          </div>
        );

      case 'style':
        const styleOptions = [...step.options];
        // Add "Others" option only if body type is Triangle
        if (formData.bodyType === 'Triangle') {
          styleOptions.push('Others');
        }
        
        return (
          <div className="space-y-4">
            <div className="space-y-4">
              {styleOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(step.field, option)}
                  className={`w-full p-4 text-left rounded-2xl border-2 transition-all duration-300 font-medium transform hover:scale-102 shadow-lg ${
                    formData.style === option
                      ? 'border-blue-400 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white hover:border-blue-300 text-gray-800'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            
            {/* Custom Style Input - appears when "Others" is selected AND body type is Triangle */}
            {formData.style === 'Others' && formData.bodyType === 'Triangle' && (
              <div ref={customStyleRef} className="mt-6 space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Please describe your personal style:
                </label>
                <textarea
                  value={formData.customStyle}
                  onChange={(e) => setFormData(prev => ({ ...prev, customStyle: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg resize-none"
                  placeholder="Describe your personal style..."
                  rows="3"
                />
              </div>
            )}
          </div>
        );

      case 'photo':
        return (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-blue-300 rounded-2xl p-8 hover:border-blue-400 transition-colors bg-white shadow-lg">
              <Upload className="mx-auto mb-4 text-blue-400" size={48} />
              <p className="text-gray-600 mb-4 text-center">Click to upload or drag and drop</p>
              <input
                type="file"
                accept=".jpg, .jpeg, .png, .webp, .avif"
                onChange={(e) => setFormData(prev => ({ ...prev, photo: e.target.files[0] }))}
                className="hidden"
                id="photo-upload"
              />
              <label
                htmlFor="photo-upload"
                className="bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600 cursor-pointer inline-block font-medium mx-auto block w-fit"
              >
                Choose Photo
              </label>
            </div>
            {formData.photo && (
              <p className="text-green-600 font-medium text-center">Photo uploaded! ✓</p>
            )}
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-8 text-center">
            <div className="text-6xl mb-4">💖</div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 overflow-hidden flex items-center justify-center">
      <div className="container mx-auto px-6 py-6">
        <div className="max-w-2xl mx-auto">
          {/* Main content container with progress */}
          <div className="relative">
            <div
              className={`transform transition-all duration-700 ease-in-out ${
                isAnimating ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              {/* Progress indicator */}
              <div className="mb-12">
                <div className="flex justify-center space-x-2">
                  {steps.map((_, index) => (
                    <div
                      key={index}
                      className={`h-1 rounded-full transition-all duration-700 ${
                        index <= currentStep ? 'bg-blue-500 w-8' : 'bg-gray-300 w-4'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {steps[currentStep] && (
                <div className="text-center space-y-8">
                  {/* Title with animation */}
                  <div className="space-y-4">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight animate-fadeInUp">
                      {steps[currentStep].title}
                    </h1>
                    {steps[currentStep].subtitle && (
                      <p className="text-lg text-gray-600 animate-fadeInUp animation-delay-200">
                        {steps[currentStep].subtitle}
                      </p>
                    )}
                  </div>

                  {/* Content */}
                  <div className="animate-fadeInUp animation-delay-400">
                    {renderStepContent(steps[currentStep])}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Button Row - Back button and Continue button in same row */}
          {(currentStep > 0 || shouldShowContinue(steps[currentStep])) && (
            <div 
              ref={buttonRowRef}
              className={`flex items-center mt-8 pt-4 transform transition-all duration-700 ease-in-out ${currentStep > 0 ? 'justify-between' : 'justify-center'} ${
                isAnimating ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              {/* Back button */}
              {currentStep > 0 ? (
                <button
                  onClick={handleBack}
                  className="flex py-4 px-8 rounded-2xl font-bold hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-xl   items-center space-x-2 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200 bg-white"
                >
                  <ArrowLeft size={20} />
                  <span>Back</span>
                </button>
              ) : (
                <div></div> // Empty div to maintain spacing
              )}

              {/* Continue button */}
              {shouldShowContinue(steps[currentStep]) && (
                <button
                  onClick={steps[currentStep].id === 'complete' ? handlePostUserDetails : handleContinue}
                  className={`bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-2xl font-bold hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-xl ${currentStep > 0 ? 'px-8' : 'px-10 md:px-32'}`}
                >
                  {getContinueButtonText(steps[currentStep])}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }

        .hover\\:scale-102:hover {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
};

export default InitialStoreFieldModal;