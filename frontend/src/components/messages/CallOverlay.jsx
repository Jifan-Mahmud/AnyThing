'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, Phone, Volume2, Lock, X } from 'lucide-react';
import Avatar from '../ui/Avatar';
import BrandLogo from '../ui/BrandLogo';
import { useCall } from '../../context/CallContext';

const VideoStream = ({ stream, muted = false, className }) => {
  const videoRef = useRef(null);
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);
  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={`object-cover ${className}`}
    />
  );
};

const CallOverlay = () => {
  const {
    callState,
    callType,
    otherUser,
    localStream,
    remoteStream,
    acceptCall,
    declineCall,
    endCall,
  } = useCall();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let timer;
    if (callState === 'connected') {
      setCallDuration(0);
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [callState]);

  const formatDuration = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const handleToggleVideo = () => {
    if (localStream && callType === 'video') {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  if (callState === 'idle') return null;

  // 1. INCOMING CALL
  if (callState === 'incoming') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0c0c0e]/95 flex flex-col items-center justify-center p-6">
        <div className="bezel-outer w-full max-w-xs">
          <div className="bezel-inner p-8 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border border-[#ededed]/[0.12] bg-[#232325] mb-5">
            <img
              src={otherUser?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'}
              alt={otherUser?.username || 'Caller'}
              className="w-full h-full object-cover"
            />
          </div>

          <h2 className="text-[20px] font-medium text-[#ededed]">{otherUser?.username}</h2>
          <p className="text-[13px] text-[#a1a1a6] mt-1 mb-8">
            Incoming {callType === 'video' ? 'video' : 'audio'} call
          </p>

          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={declineCall}
              className="flex flex-col items-center gap-2 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#e5484d] hover:opacity-90 flex items-center justify-center transition-[opacity,transform] duration-150 active:scale-[0.96]">
                <Phone className="w-5 h-5 text-white rotate-[135deg]" strokeWidth={1.5} />
              </div>
              <span className="text-[12px] text-[#a1a1a6]">Decline</span>
            </button>

            <button
              type="button"
              onClick={acceptCall}
              className="flex flex-col items-center gap-2 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#4cc38a] hover:opacity-90 flex items-center justify-center transition-[opacity,transform] duration-150 active:scale-[0.96]">
                <Phone className="w-5 h-5 text-[#0f0f10]" strokeWidth={1.5} />
              </div>
              <span className="text-[12px] text-[#a1a1a6]">Accept</span>
            </button>
          </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. OUTGOING CALL
  if (callState === 'outgoing') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0f0f10] flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-28 h-28 rounded-full overflow-hidden border border-[#ededed]/[0.12] bg-[#19191b] mb-6">
            <img
              src={otherUser?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike'}
              alt={otherUser?.username || 'Recipient'}
              className="w-full h-full object-cover"
            />
          </div>

          <h2 className="text-[22px] font-medium text-[#ededed]">{otherUser?.username}</h2>
          <p className="text-[13px] text-[#85858b] mt-1 mb-12">Ringing</p>

          <button
            type="button"
            onClick={endCall}
            aria-label="End call"
            className="w-14 h-14 rounded-full bg-[#e5484d] hover:opacity-90 flex items-center justify-center transition-[opacity,transform] duration-150 active:scale-[0.96] cursor-pointer"
          >
            <Phone className="w-5 h-5 text-white rotate-[135deg]" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    );
  }

  // 3. CONNECTED VIDEO CALL
  if (callState === 'connected' && callType === 'video') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0f0f10] flex flex-col">
        {remoteStream ? (
          <VideoStream stream={remoteStream} className="absolute inset-0 w-full h-full" />
        ) : (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{
              backgroundImage: `url('${
                otherUser?.avatarUrl ||
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop'
              }')`,
            }}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/75 pointer-events-none" />

        <div className="relative z-10 flex justify-between items-start p-6">
          <div className="space-y-1">
            <BrandLogo size="sm" />
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff2e83]" aria-hidden="true" />
              <span className="font-mono text-[12px] text-[#ededed] tabular-nums">
                {formatDuration(callDuration)}
              </span>
            </div>
          </div>
        </div>

        {/* Picture in Picture */}
        <div className="absolute top-6 right-6 z-20 w-32 h-44 rounded-xl overflow-hidden border border-[#ededed]/[0.16] bg-[#19191b]">
          {localStream && !isVideoOff ? (
            <VideoStream stream={localStream} muted={true} className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#19191b] text-[#85858b]">
              <VideoOff className="w-5 h-5" strokeWidth={1.5} />
            </div>
          )}
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/70 px-2 py-0.5 rounded">
            {isMuted ? (
              <MicOff className="w-3 h-3 text-[#e5484d]" strokeWidth={1.5} />
            ) : (
              <Mic className="w-3 h-3 text-[#ededed]" strokeWidth={1.5} />
            )}
            <span className="text-[11px] text-[#ededed]">You</span>
          </div>
        </div>

        <div className="absolute bottom-24 left-6 z-10">
          <div className="bg-[#141415]/85 border border-[#ededed]/[0.1] rounded-lg px-3 py-2 flex items-center gap-2.5">
            <Avatar src={otherUser?.avatarUrl} alt={otherParticipantName(otherUser)} size="sm" />
            <div>
              <p className="text-[13px] font-medium text-[#ededed] leading-none">{otherUser?.username}</p>
              <p className="text-[11px] text-[#a1a1a6] mt-1 leading-none">Connected</p>
            </div>
          </div>
        </div>

        {/* Call Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-[#141415]/90 border border-[#ededed]/[0.1] px-4 py-3 rounded-2xl">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
              isMuted ? 'bg-[#e5484d] text-white' : 'bg-[#232325] text-[#ededed] hover:bg-[#2e2e31]'
            }`}
          >
            {isMuted ? <MicOff className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Mic className="w-[18px] h-[18px]" strokeWidth={1.5} />}
          </button>

          <button
            type="button"
            onClick={handleToggleVideo}
            aria-label={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
              isVideoOff ? 'bg-[#e5484d] text-white' : 'bg-[#232325] text-[#ededed] hover:bg-[#2e2e31]'
            }`}
          >
            {isVideoOff ? <VideoOff className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Video className="w-[18px] h-[18px]" strokeWidth={1.5} />}
          </button>

          <button
            type="button"
            onClick={endCall}
            aria-label="End call"
            className="w-12 h-11 rounded-full bg-[#e5484d] hover:opacity-90 flex items-center justify-center transition-[opacity,transform] duration-150 active:scale-[0.96] cursor-pointer"
          >
            <Phone className="w-[18px] h-[18px] text-white rotate-[135deg]" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    );
  }

  // 4. CONNECTED AUDIO CALL
  if (callState === 'connected' && callType === 'audio') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0f0f10] flex flex-col">
        <div className="flex justify-between items-center p-6">
          <div className="flex items-center gap-2 text-[#85858b]">
            <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="text-[12px]">Encrypted peer connection</span>
          </div>
          <button
            type="button"
            onClick={endCall}
            aria-label="Close call"
            className="w-9 h-9 rounded-lg bg-[#19191b] border border-[#ededed]/[0.08] flex items-center justify-center hover:bg-[#232325] transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4 text-[#ededed]" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="w-28 h-28 rounded-full overflow-hidden border border-[#ededed]/[0.12] bg-[#19191b] mb-6">
            <img
              src={otherUser?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'}
              alt={otherUser?.username || 'Caller'}
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-[22px] font-medium text-[#ededed] mb-1">{otherUser?.username}</h2>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" aria-hidden="true" />
            <p className="font-mono text-[13px] text-[#a1a1a6] tabular-nums">
              {formatDuration(callDuration)}
            </p>
          </div>
        </div>

        {remoteStream && (
          <audio
            ref={(audioEl) => {
              if (audioEl && remoteStream) {
                audioEl.srcObject = remoteStream;
              }
            }}
            autoPlay
          />
        )}

        <div className="pb-12 flex flex-col items-center px-4">
          <div className="flex items-center gap-3 bg-[#19191b] border border-[#ededed]/[0.08] px-4 py-3 rounded-2xl">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                isMuted ? 'bg-[#e5484d] text-white' : 'bg-[#232325] text-[#ededed] hover:bg-[#2e2e31]'
              }`}
            >
              {isMuted ? <MicOff className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Mic className="w-[18px] h-[18px]" strokeWidth={1.5} />}
            </button>

            <button
              type="button"
              onClick={endCall}
              aria-label="End call"
              className="w-14 h-11 rounded-full bg-[#e5484d] hover:opacity-90 flex items-center justify-center transition-[opacity,transform] duration-150 active:scale-[0.96] cursor-pointer"
            >
              <Phone className="w-[18px] h-[18px] text-white rotate-[135deg]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={declineCall}
              aria-label="Speaker"
              className="w-11 h-11 rounded-full bg-[#232325] text-[#ededed] hover:bg-[#2e2e31] flex items-center justify-center transition-colors duration-150 cursor-pointer"
            >
              <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

function otherParticipantName(otherUser) {
  return otherUser?.username || 'Participant';
}

export default CallOverlay;
