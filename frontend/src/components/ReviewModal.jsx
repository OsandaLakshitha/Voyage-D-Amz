import { useState, useEffect } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const ReviewModal = ({ booking, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [formData, setFormData] = useState({
    rating: 5,
    questions: [],
    reviewText: '',
  })

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async () => {
    try {
      const { data } = await api.get('/reviews/questions')
      const questionsWithAnswers = data.questions.map(q => ({
        question: q,
        answer: 'yes'
      }))
      setQuestions(data.questions)
      setFormData(prev => ({ ...prev, questions: questionsWithAnswers }))
    } catch (error) {
      console.error(error)
      toast.error('Failed to load questions')
    }
  }

  const handleQuestionAnswer = (index, answer) => {
    const newQuestions = [...formData.questions]
    newQuestions[index] = { question: questions[index], answer }
    setFormData({ ...formData, questions: newQuestions })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.reviewText.length < 10) {
      toast.error('Review must be at least 10 characters')
      return
    }

    setLoading(true)
    try {
      await api.post('/reviews', {
        bookingId: booking._id,
        rating: formData.rating,
        questions: formData.questions,
        reviewText: formData.reviewText,
      })
      toast.success('Review submitted successfully!')
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Write a Review</h3>
              <p className="text-gray-600 mt-1">{booking.hotel?.name}</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Overall Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className="transition-transform hover:scale-110"
                >
                  <svg
                    className={`w-12 h-12 ${
                      star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
              <span className="ml-3 text-2xl font-bold text-gray-900">{formData.rating}.0</span>
            </div>
          </div>

          {/* Questions */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-4">
              Quick Questions <span className="text-red-500">*</span>
            </label>
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div key={index} className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                  <p className="font-medium text-gray-900 mb-3">{question}</p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleQuestionAnswer(index, 'yes')}
                      className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                        formData.questions[index]?.answer === 'yes'
                          ? 'bg-green-600 text-white shadow-md'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {formData.questions[index]?.answer === 'yes' && (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        Yes
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuestionAnswer(index, 'no')}
                      className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                        formData.questions[index]?.answer === 'no'
                          ? 'bg-red-600 text-white shadow-md'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {formData.questions[index]?.answer === 'no' && (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                        No
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Review Text */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Your Review <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              minLength={10}
              maxLength={1000}
              rows={6}
              value={formData.reviewText}
              onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Share your experience at this hotel... (minimum 10 characters)"
            />
            <div className="flex justify-between mt-2">
              <p className="text-sm text-gray-500">
                {formData.reviewText.length} / 1000 characters
              </p>
              {formData.reviewText.length < 10 && (
                <p className="text-sm text-red-600">
                  {10 - formData.reviewText.length} more characters needed
                </p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading || formData.reviewText.length < 10}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-4 rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 font-bold text-lg shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Submit Review'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReviewModal