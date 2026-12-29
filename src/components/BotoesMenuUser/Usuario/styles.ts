import styled from 'styled-components'

export const AvatarButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background-color: #9b8cf2;
  color: #000000;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.15s ease;

  &:hover {
    transform: translateY(-1px);
  }
`

export const Container = styled.div`
  position: relative;
  display: flex;
`

export const Panel = styled.div`
  position: absolute;
  z-index: 30;
  top: 58px;
  right: 0;
  width: min(280px, calc(100vw - 32px));
  border: 1px solid #ebe8f4;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 12px 32px rgba(31, 30, 38, 0.14);
  padding: 16px;
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`

export const Input = styled.input`
  height: 42px;
  border: 1px solid #ddd8e8;
  border-radius: 8px;
  padding: 0 12px;
  font: inherit;
`

export const Save = styled.button`
  height: 40px;
  border: none;
  border-radius: 8px;
  background: #6c63ff;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

export const Logout = styled.button`
  height: 40px;
  border: 1px solid #ddd8e8;
  border-radius: 8px;
  background: #ffffff;
  color: #9e3527;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
`
