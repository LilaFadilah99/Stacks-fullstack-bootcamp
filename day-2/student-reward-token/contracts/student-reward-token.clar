;; Simple Student Reward Token
;; Hanya 3 fungsi utama: mint, burn, get-balance

;; Define the token
(define-fungible-token reward-token)

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-insufficient-balance (err u101))
(define-constant err-invalid-amount (err u102))

;; === CORE FUNCTIONS ===

;; 1. MINT: Guru memberikan token ke siswa
(define-public (mint (student principal) (amount uint))
  (begin
    ;; Only owner/teacher can mint
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (asserts! (> amount u0) err-invalid-amount)
    ;; Mint tokens to student
    (try! (ft-mint? reward-token amount student))
    ;; Return the amount minted
    (ok amount)
  )
)

;; 2. BURN: Siswa burn token untuk redeem hadiah
(define-public (burn (amount uint))
  (let ((balance (ft-get-balance reward-token tx-sender)))
    ;; Validations
    (asserts! (> amount u0) err-invalid-amount)
    (asserts! (>= balance amount) err-insufficient-balance)
    ;; Burn tokens
    (try! (ft-burn? reward-token amount tx-sender))
    ;; Return the amount burned
    (ok amount)
  )
)

;; 3. GET-BALANCE: Check saldo token
(define-read-only (get-balance (user principal))
  (ok (ft-get-balance reward-token user))
)

;; Bonus: Get my balance (convenience function)
(define-read-only (get-my-balance)
  (ok (ft-get-balance reward-token tx-sender))
)

;; Token info (for wallet compatibility)
(define-read-only (get-name)
  (ok "Student Reward Token")
)

(define-read-only (get-symbol)
  (ok "SRT")
)

(define-read-only (get-decimals)
  (ok u0)
)