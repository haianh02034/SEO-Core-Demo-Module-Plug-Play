import React from 'react'

const TestColors: React.FC = () => {
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Custom Colors Test</h1>
      <div className="flex items-center space-x-2">
        <div className="bg-custom-light-blue h-10 w-10 border border-gray-300"></div>
        <span className="text-custom-light-blue">Bright Blue (#51e2f5)</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="bg-custom-blue-green h-10 w-10 border border-gray-300"></div>
        <span className="text-custom-blue-green">Blue Green (#9df9ef)</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="bg-custom-dusty-white h-10 w-10 border border-gray-300"></div>
        <span className="text-custom-dusty-white">Dusty White (#edf756)</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="bg-custom-pink-sand h-10 w-10 border border-gray-300"></div>
        <span className="text-custom-pink-sand">Pink Sand (#ffa8B6)</span>
      </div>
    </div>
  )
}

export default TestColors
