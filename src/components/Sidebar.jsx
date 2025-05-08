import React, { useState } from 'react'; // Import useState
import { NavLink } from 'react-router-dom'; // Import NavLink
import {
  HomeIcon, // Overview
  CalendarDaysIcon, // Events
  BeakerIcon, // Biomarkers
  MagnifyingGlassIcon, // Query
  DocumentTextIcon, // Files
  UserGroupIcon, // Patients (Keeping for now)
  ChatBubbleLeftRightIcon, // Chat (Keeping for now)
  Cog6ToothIcon, // Settings (Will be replaced)
  MapPinIcon, // Icon for pinning
  BuildingOffice2Icon, // Clinic
  UserCircleIcon, // For Profile
  BookOpenIcon, // For Diet
  ClipboardDocumentListIcon, // For Diet Plans (Corrected name)
  MicrophoneIcon, // For Transcriptions
  PencilSquareIcon // For Onboarding Forms
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const handleMouseEnter = () => {
    if (!isPinned) {
      setIsExpanded(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isPinned) {
      setIsExpanded(false);
    }
  };

  const togglePin = () => {
    setIsPinned(!isPinned);
    // Ensure it's expanded when pinned
    if (!isPinned) {
      setIsExpanded(true);
    } else {
       // Optionally collapse if unpinned and mouse is not over
       // setIsExpanded(false); // Or keep expanded until mouse leaves
    }
  };

  const sidebarWidth = isExpanded || isPinned ? 'w-64' : 'w-16';
  const navLinkPadding = isExpanded || isPinned ? 'px-4 py-2' : 'p-2';
  const itemAlignment = isExpanded || isPinned ? 'justify-start' : 'justify-center';
  const textVisibility = isExpanded || isPinned ? 'opacity-100 delay-200' : 'opacity-0';

  return (
    <div
      className={`${sidebarWidth} bg-white h-screen shadow-md flex flex-col justify-between items-center py-4 transition-all duration-300 ease-in-out relative`} // Added relative for pin button positioning
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Top Section: Logo - Kept at the top for now as per original structure, can be moved down if needed */}
      {/* Top Section: Logo and Pin Button */}
      <div className={`flex ${isExpanded || isPinned ? 'justify-between' : 'justify-center'} items-center w-full px-4 mt-2`}>
        {/* Apply padding/bg only when expanded */}
        <img src="/ICON.png" alt="Logo" className={`h-8 w-8 ${isExpanded || isPinned ? 'p-2 bg-purple-100 rounded-lg' : ''}`} />
         {/* Pin Button - Show only when expanded/hovered */}
         <button
            onClick={togglePin}
            className={`p-1 rounded text-gray-500 hover:bg-gray-200 transition-opacity duration-200 ${isExpanded || isPinned ? 'opacity-100' : 'opacity-0 absolute -right-96'}`} // Hide visually and from layout when collapsed
            title={isPinned ? "Unpin Sidebar" : "Pin Sidebar"}
          >
            <MapPinIcon className={`h-5 w-5 ${isPinned ? 'text-purple-600' : ''}`} />
          </button>
      </div>

      {/* Bottom Section: Group all navigation and settings icons here */}
      {/* justify-end is removed from parent, icons grouped in a div pushed down by justify-between */}
      {/* Bottom Section: Navigation Icons using NavLink */}
      {/* Navigation Section */}
      <nav className={`flex flex-col ${isExpanded || isPinned ? 'items-stretch w-full' : 'items-center'} space-y-2 mb-4 flex-grow mt-8 overflow-y-auto`}> {/* Removed w-full when collapsed */}
        {/* Navigation Links */}
        <NavLink to="/" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Overview" end> {/* Use flex end when collapsed */}
          <HomeIcon className="h-6 w-6 flex-shrink-0" /> {/* Added flex-shrink-0 */}
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Overview</span>}
        </NavLink>
        <NavLink to="/events" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Events"> {/* Use flex end when collapsed */}
          <CalendarDaysIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Events</span>}
        </NavLink>
        <NavLink to="/biomarkers" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Biomarkers"> {/* Use flex end when collapsed */}
          <BeakerIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Biomarkers</span>}
        </NavLink>
        <NavLink to="/query" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Query"> {/* Use flex end when collapsed */}
          <MagnifyingGlassIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Query</span>}
        </NavLink>
        <NavLink to="/files" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Files"> {/* Use flex end when collapsed */}
          <DocumentTextIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Files</span>}
        </NavLink>
        {/* Transcription Link */}
        <NavLink to="/transcriptions" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Transcriptions"> {/* Use flex end when collapsed */}
          <MicrophoneIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Transcriptions</span>}
        </NavLink>
</nav>

       {/* Bottom fixed section for Patients, Chat, and Settings */}
       {/* Apply px-2 only when expanded, center content when collapsed */}
       <div className={`mb-2 ${isExpanded || isPinned ? 'w-full px-2' : 'flex flex-col items-center'}`}>
        {/* Divider */}
        <hr className={`border-t border-gray-200 my-2 ${isExpanded || isPinned ? 'w-full' : 'w-10'}`} />
        {/* Clinic Link */}
        <NavLink to="/clinic" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Clinic"> {/* Use flex end when collapsed */}
          <BuildingOffice2Icon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Clinic</span>}
        </NavLink>
        {/* Onboarding Forms Link */}
        <NavLink to="/onboarding-forms" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Onboarding Forms">
          <PencilSquareIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Onboarding Forms</span>}
        </NavLink>
        {/* Diet Link */}
        <NavLink to="/diet" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Diet"> {/* Use flex end when collapsed */}
          <BookOpenIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Diet</span>}
        </NavLink>

        {/* Kept Patients and Chat for now, remove if not needed */}
         <NavLink to="/patients" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Patients"> {/* Use flex end when collapsed */}
          <UserGroupIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Patients</span>}
        </NavLink>
         <NavLink to="/chat" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Chat"> {/* Use flex end when collapsed */}
          <ChatBubbleLeftRightIcon className="h-6 w-6 flex-shrink-0" />
          {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Chat</span>}
        </NavLink>

         {/* Divider */}
         <hr className={`border-t border-gray-200 my-2 ${isExpanded || isPinned ? 'w-full' : 'w-10'}`} />
         {/* Profile Link (Replaces Settings) */}
         <NavLink to="/profile" className={({ isActive }) => `${navLinkPadding} rounded-md ${isExpanded || isPinned ? `flex ${itemAlignment} items-center space-x-3 w-full` : 'flex justify-end items-center'} ${ isActive ? 'bg-purple-100 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800' } transition-colors duration-150`} title="Profile"> {/* Use flex end when collapsed */}
            <UserCircleIcon className="h-6 w-6 flex-shrink-0" />
            {(isExpanded || isPinned) && <span className={`text-sm whitespace-nowrap transition-opacity duration-200 ${textVisibility}`}>Profile</span>}
          </NavLink>
       </div>
    </div>
  );
};

export default Sidebar;
