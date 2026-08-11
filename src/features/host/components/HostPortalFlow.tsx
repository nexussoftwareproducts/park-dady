'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useHostOnboarding } from '@/features/host/hooks/useHostOnboarding';
import { HostLogin } from './HostLogin';
import { HostApplicationStatus } from './HostApplicationStatus';
import { OnboardingHeader } from './onboarding/OnboardingHeader';
import { OnboardingActionBar } from './onboarding/OnboardingActionBar';
import { Step1BasicInfo } from './onboarding/Step1BasicInfo';
import { Step2GovtId } from './onboarding/Step2GovtId';
import { Step3FrontId } from './onboarding/Step3FrontId';
import { Step4BackId } from './onboarding/Step4BackId';
import { Step5Selfie } from './onboarding/Step5Selfie';
import { Step6ParkingDetails } from './onboarding/Step6ParkingDetails';
import { Step7LocationMap } from './onboarding/Step7LocationMap';
import { Step8Summary } from './onboarding/Step8Summary';

const stepLabels: Record<number, string> = {
  1: 'Continue', 2: 'Continue', 3: 'Continue', 4: 'Continue',
  5: 'Continue', 6: 'Continue', 7: 'Review summary', 8: 'Complete verification',
};
const totalSteps = 8;

export const HostPortalFlow = () => {
  const {
    stage, googleUser, authLoading, loginError, step, stepError, setStepError,
    fullName, setFullName, mobileNumber, setMobileNumber, city, setCity,
    idType, setIdType, idNumber, setIdNumber,
    frontImageUrl, setFrontImageUrl, backImageUrl, setBackImageUrl, selfieUrl, setSelfieUrl,
    parkingName, setParkingName, parkingType, setParkingType, mapLocation,
    parkingPhotos, setParkingPhotos, isCameraActive, activeCameraTarget,
    videoRef, canvasRef, mapContainerRef, searchQuery, setSearchQuery,
    showPhotoMenu, setShowPhotoMenu, photoFileRef, searchInputRef, locating, hostApp,
    fieldErrors, clearFieldError, checkingStatus, statusMessage,
    handleNextStep, handlePrevStep, handleGoogleLogin, handleSignOut,
    handleFileUpload, handleAddParkingPhoto, startCamera, stopCamera, capturePhoto,
    useCurrentLocation, handleSearchPlace, handleCompleteRegistration, handleCheckApprovalStatus,
  } = useHostOnboarding();

  const [hasMounted, setHasMounted] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted || (authLoading && stage === 'login')) {
    return (
      <div suppressHydrationWarning className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div suppressHydrationWarning className="flex flex-col items-center gap-3">
          <div suppressHydrationWarning className="w-12 h-12 rounded-2xl bg-yellow-400 flex items-center justify-center text-xl font-bold text-gray-900">
            P
          </div>
          <div suppressHydrationWarning className="flex items-center gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Checking session...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div suppressHydrationWarning className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-[Inter,system-ui,sans-serif]">
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      {stage === 'onboarding' && (
        <OnboardingHeader
          step={step}
          totalSteps={totalSteps}
          onBack={handlePrevStep}
        />
      )}

      {/* Login Stage */}
      {stage === 'login' && (
        <HostLogin
          onGoogleLogin={handleGoogleLogin}
          authLoading={authLoading}
          loginError={loginError}
        />
      )}

      {/* Onboarding Stage */}
      {stage === 'onboarding' && (
        <div className="max-w-lg mx-auto w-full px-5 py-6 pb-28 flex flex-col flex-1 animate-fadeIn">
          <div className="space-y-5 flex-1">
            {step === 1 && (
              <Step1BasicInfo
                fullName={fullName} setFullName={setFullName}
                mobileNumber={mobileNumber} setMobileNumber={setMobileNumber}
                city={city} setCity={setCity}
                fieldErrors={fieldErrors}
                onClearError={clearFieldError}
              />
            )}
            {step === 2 && (
              <Step2GovtId
                idType={idType} setIdType={setIdType}
                idNumber={idNumber} setIdNumber={setIdNumber}
                fieldErrors={fieldErrors}
                onClearError={clearFieldError}
              />
            )}
            {step === 3 && (
              <Step3FrontId
                frontImageUrl={frontImageUrl}
                fieldErrors={fieldErrors}
                onFileUpload={handleFileUpload}
                setFrontImageUrl={setFrontImageUrl}
              />
            )}
            {step === 4 && (
              <Step4BackId
                backImageUrl={backImageUrl}
                fieldErrors={fieldErrors}
                onFileUpload={handleFileUpload}
                setBackImageUrl={setBackImageUrl}
              />
            )}
            {step === 5 && (
              <Step5Selfie
                selfieUrl={selfieUrl}
                fieldErrors={fieldErrors}
                isCameraActive={isCameraActive}
                activeCameraTarget={activeCameraTarget}
                videoRef={videoRef}
                onStartCamera={startCamera}
                onStopCamera={stopCamera}
                onCapturePhoto={capturePhoto}
              />
            )}
            {step === 6 && (
              <Step6ParkingDetails
                parkingName={parkingName} setParkingName={setParkingName}
                parkingType={parkingType} setParkingType={setParkingType}
                parkingPhotos={parkingPhotos} setParkingPhotos={setParkingPhotos}
                fieldErrors={fieldErrors}
                isCameraActive={isCameraActive} activeCameraTarget={activeCameraTarget}
                videoRef={videoRef} showPhotoMenu={showPhotoMenu}
                setShowPhotoMenu={setShowPhotoMenu} photoFileRef={photoFileRef}
                onStartCamera={startCamera} onStopCamera={stopCamera}
                onCapturePhoto={capturePhoto} onAddParkingPhoto={handleAddParkingPhoto}
                onClearError={clearFieldError}
              />
            )}
            {step === 7 && (
              <Step7LocationMap
                searchQuery={searchQuery} setSearchQuery={setSearchQuery}
                searchInputRef={searchInputRef} mapContainerRef={mapContainerRef}
                mapLocation={mapLocation} locating={locating}
                fieldErrors={fieldErrors}
                onUseCurrentLocation={useCurrentLocation} onSearchPlace={handleSearchPlace}
              />
            )}
            {step === 8 && (
              <Step8Summary
                fullName={fullName} mobileNumber={mobileNumber} city={city}
                idType={idType} idNumber={idNumber} frontImageUrl={frontImageUrl}
                backImageUrl={backImageUrl} selfieUrl={selfieUrl} parkingName={parkingName}
                parkingType={parkingType} parkingPhotos={parkingPhotos}
                mapLocationAddress={mapLocation?.address || ''}
              />
            )}
          </div>

          <OnboardingActionBar
            step={step}
            stepError={stepError}
            onNext={step === 8 ? handleCompleteRegistration : handleNextStep}
            stepLabels={stepLabels}
          />
        </div>
      )}

      {/* Application Status Stage */}
      {stage === 'profile' && hostApp && (
        <HostApplicationStatus
          hostApp={hostApp}
          selfieUrl={selfieUrl}
          googleUser={googleUser}
          onSignOut={handleSignOut}
          onCheckApprovalStatus={handleCheckApprovalStatus}
          checkingStatus={checkingStatus}
          statusMessage={statusMessage}
        />
      )}
    </div>
  );
};
